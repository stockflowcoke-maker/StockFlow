
'use client';
import { useState, useEffect } from 'react';

export default function CookiePolicyPage() {
    const [effectiveDate, setEffectiveDate] = useState('');

    useEffect(() => {
        setEffectiveDate(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
    }, []);

    return (
        <div className="bg-background">
            <div className="container mx-auto px-4 py-16">
                <article className="prose max-w-4xl mx-auto">
                    <h1>Cookie Policy</h1>
                    {effectiveDate && <p className="text-muted-foreground">Effective Date: {effectiveDate}</p>}
                    
                    <h2>What Are Cookies</h2>
                    <p>As is common practice with almost all professional websites, this site uses cookies, which are tiny files that are downloaded to your computer, to improve your experience. This page describes what information they gather, how we use it, and why we sometimes need to store these cookies.</p>

                    <h2>How We Use Cookies</h2>
                    <p>We use cookies for a variety of reasons detailed below. Unfortunately, in most cases, there are no industry standard options for disabling cookies without completely disabling the functionality and features they add to this site. It is recommended that you leave on all cookies if you are not sure whether you need them or not in case they are used to provide a service that you use.</p>
                    <ul>
                        <li><strong>Account related cookies:</strong> If you create an account with us, then we will use cookies for the management of the signup process and general administration. These cookies will usually be deleted when you log out; however, in some cases, they may remain afterward to remember your site preferences when logged out.</li>
                        <li><strong>Login related cookies:</strong> We use cookies when you are logged in so that we can remember this fact. This prevents you from having to log in every single time you visit a new page.</li>
                        <li><strong>Site preferences cookies:</strong> In order to provide you with a great experience on this site, we provide the functionality to set your preferences for how this site runs when you use it.</li>
                    </ul>

                    <h2>Your Choices</h2>
                    <p>You can choose to disable cookies through your individual browser options. To know more detailed information about cookie management with specific web browsers, it can be found at the browsers' respective websites. Please note that disabling cookies may affect the functionality of this and many other websites that you visit.</p>

                    <h2>Contact Us</h2>
                    <p>If you have any questions about our use of cookies, please contact us at <a href="mailto:support@stockflow.co.ke">support@stockflow.co.ke</a>.</p>
                </article>
            </div>
        </div>
    );
}
