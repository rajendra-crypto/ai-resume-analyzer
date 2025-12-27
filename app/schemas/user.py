from pydantic import BaseModel, EmailStr, Field

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=4, max_length=50)

class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4, max_length=50)
