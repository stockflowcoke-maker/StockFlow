
'use client';
import { useState, useEffect } from 'react';

export default function TermsPage() {
    const [effectiveDate, setEffectiveDate] = useState('');

    useEffect(() => {
        setEffectiveDate(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    }, []);

    return (
        <div className="bg-background">
            <div className="container mx-auto px-4 py-16">
                <article className="prose max-w-4xl mx-auto">
                    <h1>Terms and Conditions</h1>
                    {effectiveDate && <p className="text-muted-foreground">Effective Date: {effectiveDate}</p>}
                    
                    <h2>1. Introduction</h2>
                    <p>By using StockFlow (the "Service"), you agree to these Terms and Conditions. If you disagree with any part of the terms, then you may not access the Service.</p>

                    <h2>2. Service</h2>
                    <p>StockFlow is a cloud-based inventory management system offering features such as tracking, alerts, and AI-powered insights.</p>

                    <h2>3. Free Trial</h2>
                    <p>You get a 1-week free trial. After the trial period, you must select a paid plan to continue using the service. The available plans are Ksh 4,000/month for the Starter plan and Ksh 10,000/month for the Pro plan.</p>

                    <h2>4. Payment</h2>
                    <p>Payments are made monthly in Kenyan Shillings (Ksh). We will bill you in advance on a recurring, periodic basis (each month). Non-payment may result in the suspension or termination of your account.</p>

                    <h2>5. User Responsibility</h2>
                    <p>You are responsible for the accuracy of your inventory data and for maintaining the confidentiality of your account and password. You agree to accept responsibility for all activities that occur under your account.</p>

                    <h2>6. Data Security</h2>
                    <p>We use secure cloud servers and industry-standard security measures to protect your data. However, we are not liable for data loss caused by user negligence, such as sharing login credentials or failing to use a strong password.</p>

                    <h2>7. Cancellation</h2>
                    <p>You can cancel your subscription at any time. The cancellation will take effect at the end of the current billing cycle. No refunds will be provided for partial months of service.</p>
                    
                    <h2>8. Changes to Terms</h2>
                    <p>We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will notify users of any major changes via email or through the Service.</p>

                    <h2>9. Contact Us</h2>
                    <p>If you have any questions about these Terms, please contact us at <a href="mailto:support@stockflow.co.ke">support@stockflow.co.ke</a>.</p>
                </article>
            </div>
        </div>
    );
}
