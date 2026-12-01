from fastapi import FastAPI
from main import app as main_app

# Expose the main FastAPI app for Vercel serverless functions
app = main_app