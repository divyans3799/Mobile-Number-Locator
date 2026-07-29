import phonenumbers
from phonenumbers import geocoder, carrier
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import os

app = FastAPI(title="Mobile Number Locator API")

# Ensure the static directory exists
os.makedirs("static", exist_ok=True)

class NumberRequest(BaseModel):
    phone_number: str

@app.post("/api/locate")
async def locate_number(request: NumberRequest):
    try:
        # We assume Indian numbers if no country code is provided, 
        # but the frontend will enforce +91 or we will parse it.
        # Let's try parsing assuming it's an Indian number if no + is found,
        # otherwise we parse it normally.
        num_str = request.phone_number.strip()
        if not num_str.startswith("+"):
            num_str = "+91" + num_str
            
        parsed_number = phonenumbers.parse(num_str, None)
        
        if not phonenumbers.is_valid_number(parsed_number):
            raise HTTPException(status_code=400, detail="Invalid phone number.")
            
        region = geocoder.description_for_number(parsed_number, "en")
        service_provider = carrier.name_for_number(parsed_number, "en")
        
        # If it's a valid Indian number but region is empty, it might be just "India"
        if not region:
            region = "Unknown Region"
            
        if not service_provider:
            service_provider = "Unknown Carrier"
            
        return {
            "success": True,
            "number": num_str,
            "region": region,
            "carrier": service_provider
        }
        
    except phonenumbers.phonenumberutil.NumberParseException:
        raise HTTPException(status_code=400, detail="Could not parse the phone number.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Mount the static directory to serve frontend files
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
async def root():
    return FileResponse("static/index.html")
