'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LoginDialog({ open, onOpenChange }: LoginDialogProps) {
  const { signIn } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [pin, setPin] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const SECRET_PIN = '2526';

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === SECRET_PIN || pin === 'mogamoga') {
      setError('');
      setStep(2);
    } else {
      setError('Incorrect PIN. Please try again.');
    }
  };

  const handleNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter your username.');
      return;
    }
    
    setLoading(true);
    setError('');
    try {
      await signIn(username.trim());
      onOpenChange(false);
      setTimeout(() => {
        setStep(1);
        setPin('');
        setUsername('');
      }, 300);
    } catch (err: any) {
      console.error(err);
      setError('Failed to sign in. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      if (!loading) {
        onOpenChange(newOpen);
        if (!newOpen) {
          setTimeout(() => {
            setStep(1);
            setPin('');
            setUsername('');
            setError('');
          }, 300);
        }
      }
    }}>
      <DialogContent className="sm:max-w-md bg-background/95 backdrop-blur-xl border border-border/50">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display text-center">
            {step === 1 ? 'Enter Community PIN' : 'Welcome!'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {step === 1 ? 'Please enter the access PIN to continue.' : 'What should we call you?'}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <motion.form 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onSubmit={handlePinSubmit} 
            className="space-y-6 py-4"
          >
            <div className="space-y-3">
              <Label htmlFor="pin" className="sr-only">PIN</Label>
              <Input
                id="pin"
                type="password"
                autoFocus
                className="text-center text-3xl tracking-widest font-mono h-16 bg-muted/20"
                value={pin}
                onChange={(e) => {
                  setError('');
                  setPin(e.target.value);
                }}
                placeholder="••••"
              />
              {error && <p className="text-sm text-destructive text-center">{error}</p>}
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={pin.length < 4}>
              Continue
            </Button>
          </motion.form>
        ) : (
          <motion.form 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onSubmit={handleNameSubmit} 
            className="space-y-6 py-4"
          >
            <div className="space-y-3">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                autoFocus
                className="h-12 bg-muted/20"
                value={username}
                onChange={(e) => {
                  setError('');
                  setUsername(e.target.value);
                }}
                placeholder="e.g. Ahad"
              />
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={!username.trim() || loading}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Join'}
            </Button>
          </motion.form>
        )}
      </DialogContent>
    </Dialog>
  );
}
