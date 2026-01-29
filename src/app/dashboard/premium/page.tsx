
'use client';

import { Check, Crown, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const tiers = [
  {
    name: "Monthly",
    price: "₹99",
    priceSuffix: "/ month",
    features: [
      "Access all Premium Features",
      "Unlimited AI Doubt Solving",
      "Full Test Series Access",
      "Ad-free Experience",
      "Priority Support",
    ],
    cta: "Choose Monthly",
  },
  {
    name: "Yearly",
    price: "₹899",
    priceSuffix: "/ year",
    features: [
        "Everything in Monthly Plan",
        "Save 25% compared to monthly",
        "Exclusive Yearly Content",
        "Early access to new features",
        "One-on-one Mentorship session",
    ],
    cta: "Choose Yearly",
    popular: true,
  },
];

export default function PremiumPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-center text-center gap-4">
        <div className="bg-yellow-100 dark:bg-yellow-900/50 p-3 rounded-full">
            <Crown className="h-8 w-8 text-yellow-500 dark:text-yellow-400" />
        </div>
        <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight">Unlock Your Full Potential</h1>
            <p className="text-xl text-muted-foreground max-w-2xl">
                Go Premium to get exclusive access to all test series, unlimited AI doubt solving, an ad-free experience, and much more.
            </p>
        </div>
      </div>

      <Tabs defaultValue="yearly" className="w-full max-w-4xl mx-auto">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly (Save 25%)</TabsTrigger>
        </TabsList>
        <TabsContent value="monthly">
          <PricingCard tier={tiers[0]} />
        </TabsContent>
         <TabsContent value="yearly">
          <PricingCard tier={tiers[1]} />
        </TabsContent>
      </Tabs>
      
    </div>
  );
}

const PricingCard = ({ tier }: { tier: (typeof tiers)[0] }) => {
    return (
        <Card className={`mt-4 ${tier.popular ? 'border-primary shadow-lg' : ''}`}>
             {tier.popular && (
                <div className="bg-primary text-primary-foreground text-center py-1.5 px-3 text-sm font-semibold rounded-t-lg flex items-center justify-center gap-2">
                    <Star className="h-4 w-4" />
                    Most Popular
                </div>
            )}
            <CardHeader className="text-center">
                <CardTitle className="text-3xl">{tier.name}</CardTitle>
                <CardDescription>
                    <span className="text-4xl font-bold text-foreground">{tier.price}</span>
                    <span className="text-muted-foreground">{tier.priceSuffix}</span>
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <ul className="space-y-3">
                    {tier.features.map((feature) => (
                        <li key={feature} className="flex items-start">
                            <Check className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                            <span className="text-muted-foreground">{feature}</span>
                        </li>
                    ))}
                </ul>
            </CardContent>
            <CardFooter>
                <Button className="w-full" size="lg">
                    <Crown className="mr-2 h-5 w-5"/>
                    {tier.cta}
                </Button>
            </CardFooter>
        </Card>
    )
}
