import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def email_send(receiver_email, password):
    sender_email = "converseai32@gmail.com"
    sender_password = "ihtm ojtn bdfs civi"  # Make sure this is an App Password

    subject = "Password Reset for Your ConverseAI Account"
    body = f"""
    Hello Dear {receiver_email.split("@")[0]},

    Your password for ConverseAI is: {password}

    If you didn't request this, please ignore this email.

    Regards,  
    ConverseAI Team
    """

    # Create email message
    message = MIMEMultipart()
    message["Subject"] = subject
    message["From"] = f"ConverseAI Team <{sender_email}>"
    message["To"] = receiver_email
    message.attach(MIMEText(body, "plain"))

    try:
        print("📤 Connecting to SMTP server...")
        with smtplib.SMTP("smtp.gmail.com", 587) as server:
            server.set_debuglevel(1)  # Debug mode ON
            server.starttls()  # Secure connection
            print("🔒 TLS started")

            print("🔑 Logging in to Gmail...")
            server.login(sender_email, sender_password)  # Login

            print(f"📩 Sending email to {receiver_email}...")
            server.sendmail(sender_email, receiver_email, message.as_string())  # Send email
            print("✅ Email sent successfully!")

        return 1  # Success
    except smtplib.SMTPAuthenticationError:
        print("❌ Authentication error! Check your email & password.")
    except smtplib.SMTPConnectError:
        print("❌ Could not connect to the SMTP server.")
    except smtplib.SMTPException as e:
        print(f"❌ SMTP Error: {e}")
    except Exception as e:
        print(f"❌ Unknown error: {e}")

    return 0  # Failure

# email_send('kamaleshudgata@gmail.com', 'kamu')  # Uncomment for testing
