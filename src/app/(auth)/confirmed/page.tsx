
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function ConfirmedPage() {
    return (
        <Card className="w-full max-w-md shadow-lg">
            <CardHeader className="text-center">
                <div className="mx-auto h-16 w-16 text-green-600">
                    <CheckCircle className="h-16 w-16" />
                </div>
                <CardTitle className="mt-4 text-2xl font-headline tracking-tight text-green-700">
                    Email Confirmed!
                </CardTitle>
                <CardDescription className="mt-2 text-sm">
                    Your account is now active. You can now log in.
                </CardDescription>
            </CardHeader>
            <CardFooter>
                <Button asChild className="w-full">
                    <Link href="/login">Go to Login</Link>
                </Button>
            </CardFooter>
        </Card>
    )
}
