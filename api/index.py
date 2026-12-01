import sys, os
sys.path.append(os.getcwd())

from main import app
from mangum import Mangum

app = app # Ensure app is exported

handler = Mangum(app)