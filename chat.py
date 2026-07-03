from pymongo import MongoClient
from werkzeug.security import check_password_hash

client = MongoClient("mongodb://localhost:27017/")
db = client["Chatbot"]
admins_collection = db["admin"]

# Get login input
email_input = "admin@ConverseAI23gmail.com"  # Replace with form input
password_input = "Admin23@123"  # Replace with form input

# Fetch admin data
admin = admins_collection.find_one({"email": email_input})

if admin:
    stored_hashed_password = admin["password"]
    if check_password_hash(stored_hashed_password, password_input):
        print("Login Successful!")
    else:
        print("Invalid Password!")  # Debugging message
else:
    print("User not found!")  # Debugging message
