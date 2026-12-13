import { useState } from 'react';
import { X, Mail, Lock, User, Phone, Eye, EyeOff, Chrome, AlertCircle, Briefcase, FileText } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { useAuth } from '../../contexts/AuthContext';
import { Switch } from './ui/switch';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: () => void;
}

export function AuthModal({ isOpen, onClose, onLogin }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isOperatorSignup, setIsOperatorSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  // Operator fields
  const [companyName, setCompanyName] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');

  const { login, signup, signupAsOperator, loginWithGoogle } = useAuth();

  const clearForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setCompanyName('');
    setLicenseNumber('');
    setContactPerson('');
    setLocalError(null);
    setIsOperatorSignup(false);
  };

  const handleClose = () => {
    clearForm();
    onClose();
  };

  const handleSwitchMode = () => {
    clearForm();
    setIsSignUp((prev) => !prev);
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setLocalError(null);
    try {
      await loginWithGoogle();
      handleClose();
      onLogin();
    } catch (err: unknown) {
      setLocalError((err as { message?: string })?.message || 'Google sign-in failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLocalError(null);

    try {
      if (isSignUp) {
        if (isOperatorSignup) {
          // Validate operator fields
          if (!companyName.trim() || !licenseNumber.trim() || !phone.trim()) {
            setLocalError('All fields including Company Name and License Number are required.');
            setIsLoading(false);
            return;
          }
          await signupAsOperator({
            email,
            password,
            name: name.trim(),
            phone: phone.trim(),
            companyName: companyName.trim(),
            licenseNumber: licenseNumber.trim(),
            contactPerson: contactPerson.trim() || undefined
          });
        } else {
          // Regular user signup
          if (!name.trim()) {
            setLocalError('Full name is required');
            setIsLoading(false);
            return;
          }
          await signup(name.trim(), email, password);
        }
      } else {
        await login(email, password);
      }
      handleClose();
      onLogin();
    } catch (err: unknown) {
      setLocalError((err as { message?: string })?.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center">
            {isSignUp ? (isOperatorSignup ? 'Partner Registration' : 'Create Account') : 'Welcome Back'}
          </DialogTitle>
          <DialogDescription className="text-center text-sm text-slate-600">
            {isSignUp
              ? 'Join us to access helicopter services'
              : 'Sign in to continue your booking'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Error Banner */}
          {localError && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{localError}</span>
            </div>
          )}

          {/* Social Auth (Hidden for operator signup to simplify flow) */}
          {!isOperatorSignup && (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full h-11"
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                <Chrome className="h-5 w-5 mr-2" />
                Continue with Google
              </Button>

              <div className="relative">
                <Separator />
                <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-slate-500">
                  OR
                </span>
              </div>
            </>
          )}

          {/* Email/Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-100">
                <Label htmlFor="operator-mode" className="cursor-pointer">Register as Operator?</Label>
                <Switch
                  id="operator-mode"
                  checked={isOperatorSignup}
                  onCheckedChange={setIsOperatorSignup}
                  disabled={isLoading}
                />
              </div>
            )}

            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="auth-name">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="auth-name"
                    type="text"
                    placeholder="Enter your full name"
                    className="pl-10"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            {isSignUp && isOperatorSignup && (
              <>
                <div className="space-y-2 animate-in slide-in-from-top-2">
                  <Label htmlFor="auth-company">Company Name</Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="auth-company"
                      type="text"
                      placeholder="Enter company name"
                      className="pl-10"
                      required
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2 animate-in slide-in-from-top-2">
                  <Label htmlFor="auth-license">License Number (DGCA)</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="auth-license"
                      type="text"
                      placeholder="e.g. OP-2024-XXX"
                      className="pl-10"
                      required
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="auth-email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="auth-email"
                  type="email"
                  placeholder="Enter your email"
                  className="pl-10"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                />
              </div>
            </div>

            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="auth-phone">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    id="auth-phone"
                    type="tel"
                    placeholder="+91 XXXXX XXXXX"
                    className="pl-10"
                    required={isOperatorSignup}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="auth-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="pl-10 pr-10"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-[#1e3a8a] to-[#2563eb] hover:from-[#2563eb] hover:to-[#3b82f6]"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  {isSignUp ? (isOperatorSignup ? 'Registering...' : 'Creating Account...') : 'Signing In...'}
                </span>
              ) : (
                isSignUp ? (isOperatorSignup ? 'Register as Partner' : 'Create Account') : 'Sign In'
              )}
            </Button>
          </form>

          <div className="text-center text-sm">
            <span className="text-slate-600">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}
            </span>{' '}
            <button
              onClick={handleSwitchMode}
              className="text-[#2563eb] font-semibold hover:underline"
              disabled={isLoading}
            >
              {isSignUp ? 'Sign In' : 'Sign Up'}
            </button>
          </div>

          {isSignUp && (
            <p className="text-xs text-center text-slate-500">
              By signing up, you agree to our{' '}
              <a href="#" className="text-[#2563eb] hover:underline">Terms of Service</a>{' '}
              and{' '}
              <a href="#" className="text-[#2563eb] hover:underline">Privacy Policy</a>
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}