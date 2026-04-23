from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str
    GROQ_API_KEY: str
    APP_ENV: str = "development"
    SECRET_KEY: str = "useRandomString"
    GROQ_MODEL_PRIMARY: str = "llama-3.3-70b-versatile"
    GROQ_MODEL_LARGE: str = "llama-3.3-70b-versatile"

    class Config:
        env_file = ".env"


settings = Settings()