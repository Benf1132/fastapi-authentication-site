import enum
from sqlalchemy import Column, Integer, String, Enum
from sqlalchemy.sql.sqltypes import TIMESTAMP
from sqlalchemy.sql.expression import text
from ..database import Base

class Role(str, enum.Enum):
    user = "user"
    admin = "admin"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    password = Column(String, nullable=False)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    phone_number = Column(String, unique=True, nullable=False)
    address_line1 = Column(String, nullable=False)
    address_line2 = Column(String, nullable=True)
    city = Column(String, nullable=False)
    state = Column(String(2), nullable=False)         
    postal_code = Column(String, nullable=False)     
    country = Column(String, nullable=False, server_default="US")
    role = Column(Enum(Role, name="role_enum"), nullable=False, server_default=text("'user'"))
    created_at = Column(TIMESTAMP(timezone=True), nullable=False, server_default=text("now()"))
