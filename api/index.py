import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from mangum import Mangum
from main import app

# Vercel Python serverless handler (ASGI → HTTP via Mangum)
handler = Mangum(app)