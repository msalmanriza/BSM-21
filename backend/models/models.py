from sqlalchemy import Column, Integer, String, Text, Numeric, Boolean, Date, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base
from sqlalchemy import JSON
from sqlalchemy.orm import relationship


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(Text, nullable=False)
    phone = Column(String(20))
    address = Column(Text)
    role = Column(String(20), nullable=False, default="nasabah")
    status = Column(String(20), nullable=False, default="aktif")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now())

    transactions = relationship("Transaction", back_populates="user", cascade="all, delete")


class WasteType(Base):
    __tablename__ = "waste_types"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(100))
    price_per_kg = Column(Integer, nullable=False, default=0)
    purchase_price = Column(Integer, nullable=False, default=0)
    selling_price = Column(Integer, nullable=False, default=0)
    status = Column(String(20), nullable=False, default="aktif")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now())


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    total_weight = Column(Numeric(10, 2), nullable=False, default=0)
    total_amount = Column(Integer, nullable=False, default=0)
    notes = Column(Text)
    status = Column(String(20), nullable=False, default="berhasil")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now())

    user = relationship("User", back_populates="transactions")


class TransactionItem(Base):
    __tablename__ = "transaction_items"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id", ondelete="CASCADE"), nullable=False)
    waste_type_id = Column(Integer, ForeignKey("waste_types.id"), nullable=False)
    weight = Column(Numeric(10, 2), nullable=False)
    price_per_kg = Column(Integer, nullable=False)
    subtotal = Column(Integer, nullable=False)
    purchase_price = Column(Integer, nullable=False, default=0)
    selling_price = Column(Integer, nullable=False, default=0)
    profit = Column(Integer, nullable=False, default=0)


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    description = Column(Text)
    event_date = Column(Date)
    thumbnail = Column(Text)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now())


class DocumentImage(Base):
    __tablename__ = "document_images"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id", ondelete="CASCADE"), nullable=False)
    image_url = Column(Text, nullable=False)
    image_order = Column(Integer, nullable=False, default=1)


class Chat(Base):
    __tablename__ = "chats"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sender_role = Column(String(20), nullable=False)
    message = Column(Text, nullable=False)
    subject = Column(String(150))
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    receiver = Column(String(20), default="admin")
    is_read = Column(Boolean, default=False)
    created_at = Column(
        DateTime,
        server_default=func.now()
    )