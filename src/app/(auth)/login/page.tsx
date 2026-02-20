import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import LoginForm from '@/components/auth/LoginForm';
import { Building2 } from 'lucide-react';

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session) {
    redirect('/dashboard');
  }

  return (
    <div className="flex min-h-screen">
      {/* Left Side - Blue Background with Tagline */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-600 to-primary-800 p-12 flex-col justify-between">
        <div className="flex items-center gap-3 text-white">
          <Building2 className="h-10 w-10" />
          <span className="text-2xl font-bold">CivilCost Pro</span>
        </div>

        <div className="text-white">
          <h1 className="text-5xl font-bold mb-6">
            Smart Construction
            <br />
            Cost & Progress
            <br />
            Management
          </h1>
          <p className="text-xl text-primary-100">
            Streamline your construction projects with automated cost estimation and real-time progress tracking.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-8 text-white">
          <div>
            <div className="text-3xl font-bold">500+</div>
            <div className="text-primary-200 text-sm">Active Projects</div>
          </div>
          <div>
            <div className="text-3xl font-bold">98%</div>
            <div className="text-primary-200 text-sm">Accuracy Rate</div>
          </div>
          <div>
            <div className="text-3xl font-bold">24/7</div>
            <div className="text-primary-200 text-sm">Project Access</div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center justify-center gap-3 text-primary-600">
            <Building2 className="h-8 w-8" />
            <span className="text-xl font-bold">CivilCost Pro</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h2>
            <p className="text-gray-600">Sign in to your account to continue</p>
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  );
}
