
'use client';
import { useState, useEffect } from 'react';

export default function PrivacyPage() {
    const [effectiveDate, setEffectiveDate] = useState('');

    useEffect(() => {
        setEffectiveDate(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    }, []);

    return (
        <div className="bg-background">
            <div className="container mx-auto px-4 py-16">
                <article className="prose max-w-4xl mx-auto">
                    <h1>Privacy Policy</h1>
                    {effectiveDate && <p className="text-muted-foreground">Effective Date: {effectiveDate}</p>}
                    
                    <h2>1. Information We Collect</h2>
                    <p>We collect information you provide directly to us, such as when you create an account, update your profile, use the interactive features of our services, or otherwise communicate with us. This information may include your name, email address, phone number, business name, and any other information you choose to provide.</p>

                    <h2>2. How We Use Your Information</h2>
                    <p>We use the information we collect to provide, maintain, and improve our services, including to:</p>
                    <ul>
                        <li>Process transactions and send you related information, including confirmations and invoices.</li>
                        <li>Send you technical notices, updates, security alerts, and support and administrative messages.</li>
                        <li>Respond to your comments, questions, and requests and provide customer service.</li>
                        <li>Monitor and analyze trends, usage, and activities in connection with our services.</li>
                    </ul>

                    <h2>3. Data Sharing</h2>
                    <p>We do not share your personal information with third parties except in the following circumstances or as otherwise described in this Privacy Policy:</p>
                    <ul>
                        <li>With your consent or at your direction.</li>
                        <li>To comply with a legal obligation.</li>
                        <li>To protect and defend the rights or property of StockFlow.</li>
                    </ul>

                    <h2>4. Data Security</h2>
                    <p>We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration, and destruction.</p>

                    <h2>5. Your Choices</h2>
                    <p>You may update, correct or delete information about you at any time by logging into your online account. If you wish to delete or deactivate your account, please email us at <a href="mailto:support@stockflow.co.ke">support@stockflow.co.ke</a>, but note that we may retain certain information as required by law or for legitimate business purposes.</p>
                    
                    <h2>6. Contact Us</h2>
                    <p>If you have any questions about this Privacy Policy, please contact us at <a href="mailto:support@stockflow.co.ke">support@stockflow.co.ke</a>.</p>
                </article>
            </div>
        </div>
    );
}
