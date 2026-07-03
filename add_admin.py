from pymongo import MongoClient


client = MongoClient("mongodb://localhost:27017/")
db = client["Chatbot"]
admins_collection = db["admin"]
password = "Admin2@123"

admin_data = {
    "email": "admin@ConverseAI2gmail.com",
    "password": password  # Store hashed password
}

admins_collection.insert_one(admin_data)
print("Admin user added successfully!")
