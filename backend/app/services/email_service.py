"""
Email Service for Trip Mode Notifications
Sends automatic emails for expense splits and settlements
"""
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Dict, Optional
from datetime import datetime

class EmailService:
    """Service for sending emails"""
    
    def __init__(self):
        self.smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
        self.smtp_port = int(os.getenv("SMTP_PORT", "587"))
        self.smtp_username = os.getenv("SMTP_USERNAME", "")
        self.smtp_password = os.getenv("SMTP_PASSWORD", "")
        self.from_email = os.getenv("FROM_EMAIL", "finwiseai@example.com")
        self.enabled = bool(self.smtp_username and self.smtp_password)
    
    def send_email(
        self,
        to_email: str,
        subject: str,
        html_body: str,
        text_body: Optional[str] = None
    ) -> bool:
        """Send an email"""
        if not self.enabled:
            print(f"📧 [Email Service Disabled] Would send to {to_email}: {subject}")
            print(f"   Body: {text_body or html_body[:100]}...")
            return True  # Return True for development/testing
        
        try:
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = self.from_email
            msg['To'] = to_email
            
            if text_body:
                msg.attach(MIMEText(text_body, 'plain'))
            msg.attach(MIMEText(html_body, 'html'))
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)
            
            print(f"✅ Email sent to {to_email}: {subject}")
            return True
        except Exception as e:
            print(f"❌ Error sending email to {to_email}: {e}")
            return False
    
    def send_expense_added_notification(
        self,
        trip_name: str,
        expense_description: str,
        amount: float,
        paid_by: str,
        participants: List[Dict[str, str]],
        split_amount: float
    ) -> bool:
        """Send notification when expense is added to trip"""
        subject = f"New expense added to {trip_name}"
        
        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #00D9FF;">💰 New Expense Added</h2>
                <p>Hello!</p>
                <p>A new expense has been added to the trip <strong>{trip_name}</strong>:</p>
                
                <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Description:</strong> {expense_description}</p>
                    <p><strong>Amount:</strong> ₹{amount:,.2f}</p>
                    <p><strong>Paid by:</strong> {paid_by}</p>
                    <p><strong>Your share:</strong> ₹{split_amount:,.2f}</p>
                </div>
                
                <p>View and manage expenses at <a href="https://finwiseai.example.com/trips">FinWiseAI</a></p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">This is an automated notification from FinWiseAI</p>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        New Expense Added
        
        A new expense has been added to the trip {trip_name}:
        
        Description: {expense_description}
        Amount: ₹{amount:,.2f}
        Paid by: {paid_by}
        Your share: ₹{split_amount:,.2f}
        
        View and manage expenses at FinWiseAI
        """
        
        results = []
        for participant in participants:
            if participant.get("email"):
                result = self.send_email(
                    participant["email"],
                    subject,
                    html_body,
                    text_body
                )
                results.append(result)
        
        return all(results)
    
    def send_settlement_notification(
        self,
        trip_name: str,
        from_user: str,
        to_user: str,
        amount: float,
        to_email: str
    ) -> bool:
        """Send notification for settlement"""
        subject = f"Settlement reminder for {trip_name}"
        
        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #00D9FF;">💸 Settlement Reminder</h2>
                <p>Hello {to_user}!</p>
                <p>You owe <strong>{from_user}</strong> for expenses in the trip <strong>{trip_name}</strong>:</p>
                
                <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ffc107;">
                    <p style="font-size: 24px; font-weight: bold; color: #333; margin: 0;">
                        ₹{amount:,.2f}
                    </p>
                </div>
                
                <p>Please settle this amount at your earliest convenience.</p>
                <p>View trip details at <a href="https://finwiseai.example.com/trips">FinWiseAI</a></p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">This is an automated notification from FinWiseAI</p>
            </div>
        </body>
        </html>
        """
        
        text_body = f"""
        Settlement Reminder
        
        Hello {to_user}!
        
        You owe {from_user} for expenses in the trip {trip_name}:
        
        Amount: ₹{amount:,.2f}
        
        Please settle this amount at your earliest convenience.
        View trip details at FinWiseAI
        """
        
        return self.send_email(to_email, subject, html_body, text_body)
    
    def send_trip_summary(
        self,
        trip_name: str,
        total_spent: float,
        budget: float,
        participants: List[Dict[str, str]],
        settlements: List[Dict]
    ) -> bool:
        """Send trip summary email"""
        subject = f"Trip Summary: {trip_name}"
        
        settlements_html = ""
        if settlements:
            settlements_html = "<h3>Settlements:</h3><ul>"
            for settlement in settlements:
                settlements_html += f"<li>{settlement['from']} → {settlement['to']}: ₹{settlement['amount']:,.2f}</li>"
            settlements_html += "</ul>"
        else:
            settlements_html = "<p>All expenses are settled! 🎉</p>"
        
        html_body = f"""
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #00D9FF;">✈️ Trip Summary: {trip_name}</h2>
                
                <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 20px 0;">
                    <p><strong>Total Spent:</strong> ₹{total_spent:,.2f}</p>
                    <p><strong>Budget:</strong> ₹{budget:,.2f}</p>
                    <p><strong>Remaining:</strong> ₹{budget - total_spent:,.2f}</p>
                    <p><strong>Participants:</strong> {len(participants)}</p>
                </div>
                
                {settlements_html}
                
                <p>View full trip details at <a href="https://finwiseai.example.com/trips">FinWiseAI</a></p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">This is an automated notification from FinWiseAI</p>
            </div>
        </body>
        </html>
        """
        
        results = []
        for participant in participants:
            if participant.get("email"):
                result = self.send_email(
                    participant["email"],
                    subject,
                    html_body
                )
                results.append(result)
        
        return all(results)

# Global email service instance
email_service = EmailService()



