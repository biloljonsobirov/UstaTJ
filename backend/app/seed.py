from sqlalchemy.orm import Session, selectinload

from app.config import settings
from app.models import Review, Specialist, User
from app.security import hash_password

SPECIALISTS = [
    {
        "full_name": "Фарход Рахимов",
        "title": "Сантехник, аварийный выезд",
        "category": "Сантехника",
        "city": "Душанбе",
        "bio": "Монтаж и ремонт водоснабжения, отопления и канализации. Работаю аккуратно, с гарантией на соединения.",
        "price_from": 80,
        "rating": 4.9,
        "reviews_count": 128,
        "experience_years": 12,
        "photo_url": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Малика Саидова",
        "title": "Мастер чистоты и химчистки",
        "category": "Уборка",
        "city": "Душанбе",
        "bio": "Генеральная уборка квартир и офисов, бережный уход за текстилем. Приезжаю со своим инвентарём.",
        "price_from": 60,
        "rating": 4.8,
        "reviews_count": 96,
        "experience_years": 7,
        "photo_url": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Джамшед Каримов",
        "title": "Электрик, слаботочные системы",
        "category": "Электрика",
        "city": "Худжанд",
        "bio": "Замена проводки, сборка щитов, установка освещения и розеток. Соблюдаю нормы безопасности.",
        "price_from": 90,
        "rating": 4.9,
        "reviews_count": 84,
        "experience_years": 10,
        "photo_url": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Нигора Юсупова",
        "title": "Репетитор английского языка",
        "category": "Обучение",
        "city": "Душанбе",
        "bio": "Подготовка к IELTS и разговорный английский для школьников и взрослых. Занятия онлайн и очно.",
        "price_from": 50,
        "rating": 5.0,
        "reviews_count": 71,
        "experience_years": 8,
        "photo_url": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Рустам Назаров",
        "title": "Мастер по ремонту квартир",
        "category": "Ремонт",
        "city": "Бохтар",
        "bio": "Отделка под ключ: штукатурка, плитка, покраска. Веду объект от сметы до сдачи.",
        "price_from": 150,
        "rating": 4.7,
        "reviews_count": 63,
        "experience_years": 14,
        "photo_url": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Азиз Холов",
        "title": "Установка кондиционеров",
        "category": "Климат",
        "city": "Душанбе",
        "bio": "Монтаж, чистка и заправка сплит-систем. Работаю с бытовыми и офисными объектами.",
        "price_from": 120,
        "rating": 4.8,
        "reviews_count": 55,
        "experience_years": 9,
        "photo_url": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Сабина Исмоилова",
        "title": "Дизайнер интерьера",
        "category": "Дизайн",
        "city": "Худжанд",
        "bio": "Планировки, подбор материалов и авторский надзор. Помогаю собрать спокойный и практичный интерьер.",
        "price_from": 200,
        "rating": 4.9,
        "reviews_count": 42,
        "experience_years": 6,
        "photo_url": "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80",
    },
    {
        "full_name": "Парвиз Шарипов",
        "title": "Автоэлектрик и диагностика",
        "category": "Авто",
        "city": "Куляб",
        "bio": "Компьютерная диагностика, ремонт электрики и сигнализаций. Выезд по городу в день обращения.",
        "price_from": 70,
        "rating": 4.6,
        "reviews_count": 39,
        "experience_years": 11,
        "photo_url": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    },
]

REVIEWS = [
    (1, "Мадина К.", 5, "Приехал в тот же день, течь устранил быстро и чисто."),
    (1, "Икром С.", 5, "Объяснил причину поломки и не навязывал лишние работы."),
    (2, "Лола А.", 5, "Квартира после уборки выглядит как новая."),
    (3, "Шерзод М.", 5, "Собрал щит аккуратно, всё подписал."),
    (4, "Алина Р.", 5, "Спокойная подача, ребёнок начал говорить увереннее."),
    (5, "Бахром Т.", 4, "Смета совпала с итогом, сроки выдержал."),
]


def seed_if_empty(db: Session) -> None:
    if db.query(User).filter(User.role == "admin").first() is None:
        db.add(
            User(
                email=settings.admin_email.lower(),
                password_hash=hash_password(settings.admin_password),
                full_name="Администратор UstaTJ",
                phone="",
                city="Душанбе",
                role="admin",
            )
        )

    if db.query(Specialist).count() == 0:
        created: list[Specialist] = []
        for item in SPECIALISTS:
            specialist = Specialist(**item, verified=True)
            db.add(specialist)
            created.append(specialist)
        db.flush()
        for specialist_index, author, rating, text in REVIEWS:
            db.add(
                Review(
                    specialist_id=created[specialist_index - 1].id,
                    author_name=author,
                    rating=rating,
                    text=text,
                )
            )
    db.commit()
    restore_demo_reviews(db)


REVIEW_AUTHORS = [
    "Мадина К.",
    "Икром С.",
    "Лола А.",
    "Шерзод М.",
    "Алина Р.",
    "Бахром Т.",
    "Нилуфар С.",
    "Фаррух Д.",
    "Зарина М.",
    "Комрон А.",
]

REVIEW_TEXTS = [
    "Приехал вовремя и аккуратно закончил работу.",
    "Объяснил, что нужно сделать, без лишних услуг.",
    "Цена совпала с договорённостью.",
    "Работа выполнена чисто и спокойно.",
    "Быстро ответил и предложил удобное время.",
    "Результатом доволен, буду обращаться снова.",
]


def restore_demo_reviews(db: Session) -> None:
    targets = {item["full_name"]: item for item in SPECIALISTS}
    specialists = db.query(Specialist).options(selectinload(Specialist.reviews)).all()
    changed = False
    for specialist in specialists:
        target = targets.get(specialist.full_name)
        if target is None:
            continue
        missing = target["reviews_count"] - len(specialist.reviews)
        for index in range(max(missing, 0)):
            rating = 5 if target["rating"] >= 4.8 or index % 5 else 4
            db.add(
                Review(
                    specialist_id=specialist.id,
                    author_name=REVIEW_AUTHORS[index % len(REVIEW_AUTHORS)],
                    rating=rating,
                    text=REVIEW_TEXTS[index % len(REVIEW_TEXTS)],
                )
            )
            changed = True
        if missing > 0:
            db.flush()
            db.refresh(specialist, attribute_names=["reviews"])
        actual = len(specialist.reviews)
        if specialist.reviews_count != actual:
            specialist.reviews_count = actual
            changed = True
    if changed:
        db.commit()
