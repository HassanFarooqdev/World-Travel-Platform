from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, and_
from typing import Optional, List
import json, os, uuid
from app.database import get_db
from app.models.tour import Tour, TourCategory, TourImage, TourSchedule
from app.schemas.tour import TourCreate, TourUpdate, TourResponse, TourListResponse, CategoryResponse
from app.api.deps import get_current_user, get_current_admin
from app.models.user import User
from app.core.config import settings

router = APIRouter(prefix="/tours", tags=["Tours"])


@router.get("/categories", response_model=List[CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(TourCategory).filter(TourCategory.is_active == True).all()


@router.get("/", response_model=dict)
def get_tours(
    page: int = Query(1, ge=1),
    per_page: int = Query(12, ge=1, le=50),
    search: Optional[str] = None,
    category: Optional[str] = None,
    destination: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    duration: Optional[int] = None,
    featured: Optional[bool] = None,
    difficulty: Optional[str] = None,
    sort_by: str = "created_at",
    sort_order: str = "desc",
    db: Session = Depends(get_db)
):
    query = db.query(Tour).options(
        joinedload(Tour.category),
        joinedload(Tour.images)
    ).filter(Tour.status == "active")

    if search:
        query = query.filter(
            or_(
                Tour.title.ilike(f"%{search}%"),
                Tour.destination.ilike(f"%{search}%"),
                Tour.description.ilike(f"%{search}%")
            )
        )
    if category:
        query = query.join(TourCategory).filter(TourCategory.slug == category)
    if destination:
        query = query.filter(Tour.destination.ilike(f"%{destination}%"))
    if min_price:
        query = query.filter(Tour.price >= min_price)
    if max_price:
        query = query.filter(Tour.price <= max_price)
    if duration:
        query = query.filter(Tour.duration_days <= duration)
    if featured is not None:
        query = query.filter(Tour.featured == featured)
    if difficulty:
        query = query.filter(Tour.difficulty_level == difficulty)

    total = query.count()

    # Sorting
    sort_col = getattr(Tour, sort_by, Tour.created_at)
    if sort_order == "asc":
        query = query.order_by(sort_col.asc())
    else:
        query = query.order_by(sort_col.desc())

    tours = query.offset((page - 1) * per_page).limit(per_page).all()

    # Manually serialize to avoid Pydantic unknown-type error with SQLAlchemy ORM
    def serialize_tour(t):
        return {
            "id": t.id,
            "title": t.title,
            "slug": t.slug,
            "short_description": t.short_description,
            "destination": t.destination,
            "country": t.country,
            "duration_days": t.duration_days,
            "duration_nights": getattr(t, "duration_nights", 0),
            "price": float(t.price) if t.price else 0,
            "discounted_price": float(t.discounted_price) if t.discounted_price else None,
            "discount_percentage": t.discount_percentage or 0,
            "available_seats": t.available_seats,
            "featured": t.featured,
            "cover_image_url": t.cover_image_url,
            "rating_avg": float(t.rating_avg) if t.rating_avg else 0,
            "rating_count": t.rating_count or 0,
            "difficulty_level": t.difficulty_level,
            "tour_type": t.tour_type,
            "status": t.status,
            "category": {"id": t.category.id, "name": t.category.name, "slug": t.category.slug,
                         "description": t.category.description, "icon": t.category.icon,
                         "image_url": t.category.image_url} if t.category else None,
            "images": [{"id": img.id, "image_url": img.image_url, "caption": img.caption,
                        "is_primary": img.is_primary, "sort_order": img.sort_order}
                       for img in (t.images or [])],
            "created_at": t.created_at.isoformat() if t.created_at else None,
        }

    return {
        "data": [serialize_tour(t) for t in tours],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page
    }


@router.get("/featured", response_model=List[TourListResponse])
def get_featured_tours(limit: int = 6, db: Session = Depends(get_db)):
    return db.query(Tour).options(
        joinedload(Tour.category)
    ).filter(
        Tour.featured == True,
        Tour.status == "active"
    ).limit(limit).all()


@router.get("/{slug}", response_model=TourResponse)
def get_tour(slug: str, db: Session = Depends(get_db)):
    tour = db.query(Tour).options(
        joinedload(Tour.category),
        joinedload(Tour.images),
        joinedload(Tour.schedules)
    ).filter(Tour.slug == slug).first()

    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")

    # Increment view count
    tour.views_count += 1
    db.commit()
    db.refresh(tour)
    return tour


@router.post("/", response_model=TourResponse, status_code=201)
def create_tour(
    tour_data: TourCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    # Generate slug from title
    slug = tour_data.title.lower().replace(" ", "-").replace(",", "").replace("'", "")
    # Ensure unique slug
    existing = db.query(Tour).filter(Tour.slug == slug).first()
    if existing:
        slug = f"{slug}-{uuid.uuid4().hex[:6]}"

    tour = Tour(
        **tour_data.model_dump(),
        slug=slug,
        created_by=current_user.id
    )
    db.add(tour)
    db.commit()
    db.refresh(tour)
    return tour


@router.put("/{tour_id}", response_model=TourResponse)
def update_tour(
    tour_id: int,
    tour_data: TourUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")

    for key, value in tour_data.model_dump(exclude_unset=True).items():
        setattr(tour, key, value)

    db.commit()
    db.refresh(tour)
    return tour


@router.delete("/{tour_id}")
def delete_tour(
    tour_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")

    db.delete(tour)
    db.commit()
    return {"message": "Tour deleted successfully"}


@router.post("/{tour_id}/images")
async def upload_tour_image(
    tour_id: int,
    file: UploadFile = File(...),
    caption: str = "",
    is_primary: bool = False,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin)
):
    tour = db.query(Tour).filter(Tour.id == tour_id).first()
    if not tour:
        raise HTTPException(status_code=404, detail="Tour not found")

    # Save file
    upload_dir = os.path.join(settings.UPLOAD_DIR, "tours", str(tour_id))
    os.makedirs(upload_dir, exist_ok=True)

    ext = file.filename.split(".")[-1]
    filename = f"{uuid.uuid4().hex}.{ext}"
    filepath = os.path.join(upload_dir, filename)

    with open(filepath, "wb") as f:
        content = await file.read()
        f.write(content)

    image_url = f"/uploads/tours/{tour_id}/{filename}"
    image = TourImage(
        tour_id=tour_id,
        image_url=image_url,
        caption=caption,
        is_primary=is_primary,
        sort_order=db.query(TourImage).filter(TourImage.tour_id == tour_id).count()
    )
    db.add(image)
    db.commit()
    return {"image_url": image_url, "id": image.id}
