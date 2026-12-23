from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session, joinedload, selectinload

from app.config import settings
from app.db import Base, engine, get_db
from app.models import Favorite, Order, Specialist, User
from app.schemas import (
    LoginIn,
    OrderIn,
    OrderOut,
    OrderStatusIn,
    ProfileIn,
    RegisterIn,
    SpecialistDetail,
    SpecialistOut,
    UserOut,
)
from app.security import (
    COOKIE_NAME,
    create_access_token,
    get_current_user,
    hash_password,
    require_admin,
    verify_password,
)
from app.seed import seed_if_empty

limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="UstaTJ API", docs_url="/api/docs", redoc_url=None)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type"],
)


def serialize_specialist(specialist: Specialist) -> SpecialistOut:
    data = SpecialistOut.model_validate(specialist)
    if "reviews" in specialist.__dict__:
        data.reviews_count = len(specialist.reviews)
    return data


def serialize_specialist_detail(specialist: Specialist) -> SpecialistDetail:
    data = SpecialistDetail.model_validate(specialist)
    data.reviews_count = len(specialist.reviews or [])
    data.reviews = sorted(data.reviews, key=lambda review: review.id, reverse=True)
    return data


def serialize_order(order: Order, db: Session) -> OrderOut:
    item = OrderOut.model_validate(order)
    specialist = db.get(Specialist, order.specialist_id)
    client = db.get(User, order.client_id)
    item.specialist_name = specialist.full_name if specialist else None
    item.client_name = client.full_name if client else None
    return item


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = next(get_db())
    try:
        seed_if_empty(db)
    finally:
        db.close()


def set_session_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        max_age=settings.access_token_expire_minutes * 60,
        path="/",
    )


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/api/auth/register", response_model=UserOut)
@limiter.limit("8/minute")
def register(request: Request, payload: RegisterIn, response: Response, db: Session = Depends(get_db)):
    if payload.role not in {"client", "specialist"}:
        raise HTTPException(status_code=400, detail="Недопустимая роль")
    email = payload.email.lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="Этот email уже зарегистрирован")
    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        full_name=payload.full_name.strip(),
        phone=payload.phone.strip(),
        city=payload.city.strip(),
        role=payload.role,
    )
    db.add(user)
    db.flush()
    if payload.role == "specialist":
        db.add(
            Specialist(
                user_id=user.id,
                full_name=user.full_name,
                title=(payload.title or "Специалист").strip()[:160],
                category=(payload.category or "Ремонт").strip()[:80],
                city=user.city,
                bio="Новый специалист на UstaTJ. Профиль можно дополнить после проверки.",
                price_from=50,
                rating=0.0,
                reviews_count=0,
                experience_years=1,
                photo_url="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
                verified=False,
            )
        )
    db.commit()
    db.refresh(user)
    set_session_cookie(response, create_access_token(user.id, user.role))
    return user


@app.post("/api/auth/login", response_model=UserOut)
@limiter.limit("10/minute")
def login(request: Request, payload: LoginIn, response: Response, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email.strip().lower()).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    set_session_cookie(response, create_access_token(user.id, user.role))
    return user


@app.post("/api/auth/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@app.get("/api/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@app.patch("/api/auth/me", response_model=UserOut)
def update_me(payload: ProfileIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    user.full_name = payload.full_name.strip()
    user.phone = payload.phone.strip()
    user.city = payload.city.strip()
    specialist = db.query(Specialist).filter(Specialist.user_id == user.id).first()
    if specialist:
        specialist.full_name = user.full_name
        specialist.city = user.city
    db.commit()
    db.refresh(user)
    return user


@app.get("/api/specialists", response_model=list[SpecialistOut])
def list_specialists(
    q: str | None = Query(default=None, max_length=80),
    city: str | None = Query(default=None, max_length=80),
    category: str | None = Query(default=None, max_length=80),
    db: Session = Depends(get_db),
):
    query = db.query(Specialist).options(selectinload(Specialist.reviews)).filter(Specialist.verified.is_(True))
    if category:
        query = query.filter(Specialist.category == category)
    items = query.order_by(Specialist.rating.desc(), Specialist.reviews_count.desc()).all()
    if city:
        city_needle = city.strip().casefold()
        items = [item for item in items if item.city.casefold() == city_needle]
    if q:
        needle = q.strip().casefold()
        items = [
            item
            for item in items
            if needle in item.full_name.casefold()
            or needle in item.title.casefold()
            or needle in item.category.casefold()
        ]
    return [serialize_specialist(item) for item in items]


@app.get("/api/specialists/{specialist_id}", response_model=SpecialistDetail)
def get_specialist(specialist_id: int, db: Session = Depends(get_db)):
    specialist = (
        db.query(Specialist)
        .options(selectinload(Specialist.reviews))
        .filter(Specialist.id == specialist_id)
        .first()
    )
    if not specialist or not specialist.verified:
        raise HTTPException(status_code=404, detail="Специалист не найден")
    return serialize_specialist_detail(specialist)


@app.get("/api/favorites", response_model=list[SpecialistOut])
def list_favorites(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Specialist)
        .options(selectinload(Specialist.reviews))
        .join(Favorite, Favorite.specialist_id == Specialist.id)
        .filter(Favorite.user_id == user.id, Specialist.verified.is_(True))
        .all()
    )
    return [serialize_specialist(item) for item in rows]


@app.post("/api/favorites/{specialist_id}")
def add_favorite(specialist_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    specialist = db.get(Specialist, specialist_id)
    if not specialist or not specialist.verified:
        raise HTTPException(status_code=404, detail="Специалист не найден")
    exists = (
        db.query(Favorite)
        .filter(Favorite.user_id == user.id, Favorite.specialist_id == specialist_id)
        .first()
    )
    if not exists:
        db.add(Favorite(user_id=user.id, specialist_id=specialist_id))
        db.commit()
    return {"ok": True}


@app.delete("/api/favorites/{specialist_id}")
def remove_favorite(specialist_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Favorite).filter(
        Favorite.user_id == user.id, Favorite.specialist_id == specialist_id
    ).delete()
    db.commit()
    return {"ok": True}


@app.post("/api/orders", response_model=OrderOut)
def create_order(payload: OrderIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    specialist = db.get(Specialist, payload.specialist_id)
    if not specialist or not specialist.verified:
        raise HTTPException(status_code=404, detail="Специалист не найден")
    order = Order(
        client_id=user.id,
        specialist_id=specialist.id,
        service=payload.service.strip(),
        city=payload.city.strip(),
        message=payload.message.strip(),
        status="new",
    )
    db.add(order)
    db.commit()
    db.refresh(order)
    return serialize_order(order, db)


@app.get("/api/orders", response_model=list[OrderOut])
def list_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(Order)
    specialist = db.query(Specialist).filter(Specialist.user_id == user.id).first()
    if user.role == "specialist" and specialist:
        query = query.filter(Order.specialist_id == specialist.id)
    else:
        query = query.filter(Order.client_id == user.id)
    orders = query.order_by(Order.created_at.desc()).all()
    return [serialize_order(order, db) for order in orders]


@app.patch("/api/orders/{order_id}", response_model=OrderOut)
def update_order_status(
    order_id: int,
    payload: OrderStatusIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.status not in {"accepted", "done"}:
        raise HTTPException(status_code=400, detail="Недопустимый статус")
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Заказ не найден")
    specialist = db.query(Specialist).filter(Specialist.user_id == user.id).first()
    is_owner = specialist is not None and order.specialist_id == specialist.id
    if user.role != "admin" and not is_owner:
        raise HTTPException(status_code=403, detail="Недостаточно прав")
    if order.status == "done":
        raise HTTPException(status_code=400, detail="Заказ уже завершён")
    if payload.status == "done" and order.status not in {"accepted", "new"}:
        raise HTTPException(status_code=400, detail="Нельзя завершить этот заказ")
    order.status = payload.status
    db.commit()
    db.refresh(order)
    return serialize_order(order, db)


@app.get("/api/admin/stats")
def admin_stats(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return {
        "users": db.query(User).count(),
        "specialists": db.query(Specialist).count(),
        "orders": db.query(Order).count(),
        "pending_specialists": db.query(Specialist).filter(Specialist.verified.is_(False)).count(),
    }


@app.get("/api/admin/users", response_model=list[UserOut])
def admin_users(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()


@app.get("/api/admin/orders", response_model=list[OrderOut])
def admin_orders(_: User = Depends(require_admin), db: Session = Depends(get_db)):
    orders = db.query(Order).order_by(Order.created_at.desc()).all()
    return [serialize_order(order, db) for order in orders]


@app.get("/api/admin/specialists", response_model=list[SpecialistOut])
def admin_specialists(
    verified: bool | None = Query(default=None),
    _: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    query = db.query(Specialist).options(selectinload(Specialist.reviews))
    if verified is not None:
        query = query.filter(Specialist.verified.is_(verified))
    items = query.order_by(Specialist.id.desc()).all()
    return [serialize_specialist(item) for item in items]


@app.patch("/api/admin/specialists/{specialist_id}/verify", response_model=SpecialistOut)
def verify_specialist(specialist_id: int, _: User = Depends(require_admin), db: Session = Depends(get_db)):
    specialist = db.get(Specialist, specialist_id)
    if not specialist:
        raise HTTPException(status_code=404, detail="Специалист не найден")
    specialist.verified = True
    db.commit()
    db.refresh(specialist)
    return serialize_specialist(specialist)
