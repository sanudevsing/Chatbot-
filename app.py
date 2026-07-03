import os
import google.generativeai as genai
from flask import Flask, render_template, redirect, url_for, jsonify, session
from flask_cors import CORS
from pymongo import MongoClient
from send import email_send
from flask_session import Session
from flask import request

# Flask App Setup
app = Flask(__name__)
CORS(app)
app.secret_key = 'your_secret_key'  # Required for session security
app.config['SESSION_TYPE'] = 'filesystem'
Session(app)

# MongoDB Configuration
try:
    client = MongoClient("mongodb://localhost:27017")
    db = client['Chatbot']
    admins_collection = db["admin"]
    users_collection = db["users"]
    print("Connected to MongoDB successfully!")
except Exception as e:
    print(f"MongoDB Connection Error: {e}")
    db = None
    users_collection = None


# Ensure API key is set in the environment
api_key = os.getenv("MY_GEMINI_API_KEY")
if not api_key:
    raise ValueError("API key is missing. Set MY_GEMINI_API_KEY in your environment.")

# Configure the AI API
genai.configure(api_key=api_key)

def format_response(text):
    """Format response using HTML for structured display."""
    formatted_text = text.replace("**", "<b>").replace("*", "<i>").replace("\n", "<br>")
    return f"<div style='font-family: Arial, sans-serif; color: #333; line-height: 1.6;'>{formatted_text}</div>"

@app.route('/api', methods=['POST'])
def get_response():
    try:
        # Get the prompt from the request
        data = request.get_json()
        prompt = data.get("prompt", "")

        if not prompt:
            return jsonify({"response": "<b>Error:</b> No prompt provided"}), 400  # If no prompt is provided

        # Generate AI response using Gemini API
        model = genai.GenerativeModel("gemini-2.0-flash")
        response = model.generate_content(prompt)

        # Apply formatting to response
        formatted_response = format_response(response.text)

        # Return the AI response in the expected format
        return jsonify({"response": formatted_response})

    except Exception as e:
        print(f"Gemini API Error: {e}")
        return jsonify({"response": "<b>Error:</b> Unable to generate response. Please try again."}), 500


# Routes for different pages
@app.route('/')
def home():
    if 'user_email' in session:
        return redirect(url_for('index'))
    return render_template('Guestchat.html')

@app.route('/index')
def index():
    if 'user_email' not in session:
        return redirect(url_for('account'))
    return render_template('index.html')

@app.route('/signup')
def signup():
    return render_template('signup.html')

@app.route('/forgot', methods=['GET', 'POST'])
def forgot():
    if request.method == 'POST':
        email_id = request.form.get('forgot_email')
        if email_id:
            results = users_collection.find_one({"email": email_id})
            if results:
                print(" Email found in DB:", results)
                password = results.get("password")
                print(" Retrieved Password:", password)

                if password:
                    result = email_send(email_id, password)
                    if result:
                        return '1'  # Success
                    else:
                        return "00"  # Failed to send email
            return '0'  # Email not found
    return render_template('forgot.html')

@app.route("/login", methods=['GET', 'POST'])
def account():
    if request.method == 'POST':
        if request.form.get('reg_email') and request.form.get('reg_pass'):
            email = request.form['reg_email']
            password = request.form['reg_pass']
            results = users_collection.find_one({"email": email})
            if results:
                return jsonify({"status": "email_exists"}), 409
            else:
                user = {"email": email, "password": password}
                users_collection.insert_one(user)
                return jsonify({"status": "registered"}), 201
        if request.form.get('login_email') and request.form.get('login_pass'):
            email = request.form['login_email']
            password = request.form['login_pass']
            results = users_collection.find_one({"email": email})
            if results and results['password'] == password:
                session['user_email'] = email  # Set session
                return jsonify({"status": "success", "redirect": url_for('index')}), 200
            else:
                return jsonify({"status": "invalid_credentials"}), 200
        if request.form.get('delete_email'):
            email = request.form['delete_email']
            result = users_collection.delete_one({"email": email})
            if result.deleted_count > 0:
                return jsonify({"status": "deleted"}), 200
            else:
                return jsonify({"status": "not_found"}), 404
    return render_template("login.html")

@app.route('/logout')
def logout():
    session.pop('user_email', None)  # Remove session
    return redirect(url_for('account'))

# Forgot Password Functionality


@app.route('/profile')
def profile():
    if 'user_email' not in session:
        return redirect(url_for('login'))

    email = session['user_email']
    user = users_collection.find_one({"email": email}, {"_id": 0})  # Exclude MongoDB ID

    if user:
        return render_template('profile.html', user=user)
    else:
        return redirect(url_for('index'))  # Redirect if user not found
@app.route("/admin", methods=["GET", "POST"])
def admin_login():
    if request.method == "POST":
        data = request.get_json()
        email_input = data.get("email")
        password_input = data.get("password")
        admin = admins_collection.find_one({"email": email_input})
        if admin and admin["password"]== password_input:
            session['admin'] = admin
            return jsonify({"message": "Login Successful"}), 200
        else:
            return jsonify({"error": "Invalid Credentials"}), 401
    return render_template("admin/admin.html")


@app.route("/admin/dashboard", methods=['GET'])
def admin_dashboard():
    if 'admin' not in session:
        return redirect("/admin")

    # Fetch users with _id as string
    users_data = [
        {"_id": str(user["_id"]), "email": user["email"]}
        for user in users_collection.find({}, {"_id": 1, "email": 1})
    ]


    return render_template("admin/admin_dashboard.html", users=users_data)


@app.route("/admin/delete/<email>", methods=["DELETE"])
def delete_user(email):
    if "admin" not in session:
        return jsonify({"error": "Unauthorized"}), 403

    email = email  # Normalize for consistency

    print(f"Received DELETE request for user: {email}")  # Debugging

    try:
        result = users_collection.delete_one({"email": email})  # Ensure correct filter

        if result.deleted_count == 1:
            print(f"User {email} deleted successfully")
            return jsonify({"message": "User deleted successfully"}), 200
        else:
            print(f"User {email} not found in database")
            return jsonify({"error": "User not found"}), 404
    except Exception as e:
        print(f"Error deleting user: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route("/admin/logout")
def admin_logout():
    session.pop("admin", None)
    return redirect("/admin")


if __name__ == '__main__':
    app.run(debug=True, port=5001)

