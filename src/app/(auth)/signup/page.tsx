import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import SignupForm from '@/components/auth/SignupForm';
import { Building2 } from 'lucide-react';

export default async function SignupPage() {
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
            Start Managing
            <br />
            Your Projects
            <br />
            Today
          </h1>
          <p className="text-xl text-primary-100">
            Join hundreds of engineers using CivilCost Pro to deliver projects on time and within budget.
          </p>
        </div>

        <div className="space-y-4 text-white">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-xl">✓</div>
            <span className="text-lg">Automated cost estimation</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-xl">✓</div>
            <span className="text-lg">Real-time progress tracking</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary-500 flex items-center justify-center text-xl">✓</div>
            <span className="text-lg">Client collaboration tools</span>
          </div>
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex items-center justify-center gap-3 text-primary-600">
            <Building2 className="h-8 w-8" />
            <span className="text-xl font-bold">CivilCost Pro</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create your account</h2>
            <p className="text-gray-600">Get started with CivilCost Pro today</p>
          </div>

          <SignupForm />
        </div>
      </div>
    </div>
  );
}
