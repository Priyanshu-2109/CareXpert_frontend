import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select";
import { Badge } from "../../components/ui/badge";
import { Heart, User, Stethoscope, MapPin, Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "../../store/authstore";
import axios from "axios";
import { toast } from "sonner";

export default function LoginSignup() {
  const [isLogin, setIsLogin] = useState(true);
 const [showLoginPassword, setShowLoginPassword] = useState(false);
const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"PATIENT" | "DOCTOR" | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Form states
  const [loginData, setLoginData] = useState({
    data: "",
    password: "",
  });
  
  const [signupData, setSignupData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "",
    specialty: "",
    clinicLocation: "",
    location: "",
  });

  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/api/user/login`,
        loginData,
        { withCredentials: true }
      );

      if (response.data.success) {
        setUser(response.data.data);
        toast.success("Login successful!");
        setLoginData({ data: "", password: "" });

        // Navigate based on role
        const role = response.data.data.role;
        if (role === "DOCTOR") {
          navigate("/dashboard/doctor");
        } else if (role === "PATIENT") {
          navigate("/dashboard/patient");
        } else if (role === "ADMIN") {
          navigate("/admin");
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

const handleSignup = async (e: React.FormEvent) => {
  e.preventDefault();

  let newErrors: Record<string, string> = {};

  // First Name
  if (!signupData.firstName.trim()) {
    newErrors.firstName = "First name is required";
  }

  // Last Name
  if (!signupData.lastName.trim()) {
    newErrors.lastName = "Last name is required";
  }

  // Email
  if (!signupData.email.trim()) {
    newErrors.email = "Email is required";
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(signupData.email)) {
      newErrors.email = "Enter a valid email address";
    }
  }

  // Role
  if (!selectedRole) {
    newErrors.role = "Please select a role";
  }

  // Password
  if (!signupData.password) {
    newErrors.password = "Password is required";
  } else if (signupData.password.length < 6) {
    newErrors.password = "Password must be at least 6 characters";
  }

  // Confirm Password
  if (signupData.password !== signupData.confirmPassword) {
    newErrors.confirmPassword = "Passwords do not match";
  }

  // Doctor fields
  if (selectedRole === "DOCTOR") {
    if (!signupData.specialty) {
      newErrors.specialty = "Specialty is required";
    }

    if (!signupData.clinicLocation.trim()) {
      newErrors.clinicLocation = "Clinic location is required";
    }
  }

  // Patient fields
  if (selectedRole === "PATIENT") {
    if (!signupData.location.trim()) {
      newErrors.location = "Location is required";
    }
  }

  setErrors(newErrors);

  if (Object.keys(newErrors).length > 0) return;

  setIsLoading(true);

  try {
    const payload = {
      firstName: signupData.firstName,
      lastName: signupData.lastName,
      email: signupData.email,
      password: signupData.password,
      role: selectedRole,
      specialty: signupData.specialty,
      clinicLocation: signupData.clinicLocation,
      location: signupData.location,
    };

    const response = await axios.post(
      `${import.meta.env.VITE_BASE_URL}/api/user/signup`,
      payload
    );

    if (response.data.success) {
      toast.success("Signup successful! Please login.");

      setSignupData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "",
        specialty: "",
        clinicLocation: "",
        location: "",
      });

      setSelectedRole(null);
      setErrors({});
      setIsLogin(true);
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || "Signup failed");
  } finally {
    setIsLoading(false);
  }
};
  const handleRoleSelect = (role: "PATIENT" | "DOCTOR") => {
    setSelectedRole(role);
    setSignupData(prev => ({ ...prev, role }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Logo */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
              <Heart className="h-8 w-8 text-white" />
            </div>
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
            Welcome to CareXpert
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Your health companion for better care
          </p>
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <Tabs value={isLogin ? "login" : "signup"} onValueChange={(value) => setIsLogin(value === "login")}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent>
            <Tabs value={isLogin ? "login" : "signup"}>
              {/* Login Tab */}
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <Label htmlFor="login-data">Email or Username</Label>
                    <Input
                      id="login-data"
                      type="text"
                      value={loginData.data}
                      onChange={(e) => setLoginData(prev => ({ ...prev, data: e.target.value }))}
                      placeholder="Enter your email or username"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showLoginPassword ? "text" : "password"}
                        value={loginData.password}
                        onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                        placeholder="Enter your password"
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowLoginPassword(!showLoginPassword)}
                      >
                       {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}      
                       </Button>
                    </div>
                  </div>

                  <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign In"}
                    
                  </Button>

                </form>
              </TabsContent>

              {/* Signup Tab */}
              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-6">
                  {/* Role Selection */}
                  <div>
                    <Label>I want to join as:</Label>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <Button
                        type="button"
                        variant={selectedRole === "PATIENT" ? "default" : "outline"}
                        className="h-20 flex flex-col items-center justify-center space-y-2"
                        onClick={() => handleRoleSelect("PATIENT")}
                      >
                        <User className="h-6 w-6" />
                        <span>Patient</span>
                      </Button>
                      <Button
                        type="button"
                        variant={selectedRole === "DOCTOR" ? "default" : "outline"}
                        className="h-20 flex flex-col items-center justify-center space-y-2"
                        onClick={() => handleRoleSelect("DOCTOR")}
                      >
                        <Stethoscope className="h-6 w-6" />
                        <span>Doctor</span>
                      </Button>
                    </div>
                  </div>
                   {errors.role && (
    <p className="text-red-500 text-sm mt-2">{errors.role}</p>
  )}
                  

                  {/* Basic Info */}
                  {/* Basic Info */}
<div className="grid grid-cols-2 gap-4">
  <div>
    <Label htmlFor="firstName">First Name</Label>
    <Input
      id="firstName"
      value={signupData.firstName}
      onChange={(e) =>
        setSignupData(prev => ({ ...prev, firstName: e.target.value }))
      }
      placeholder="John"
      required
    />
    {errors.firstName && (
      <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
    )}
  </div>

  <div>
    <Label htmlFor="lastName">Last Name</Label>
    <Input
      id="lastName"
      value={signupData.lastName}
      onChange={(e) =>
        setSignupData(prev => ({ ...prev, lastName: e.target.value }))
      }
      placeholder="Doe"
      required
    />
    {errors.lastName && (
      <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
    )}
  </div>
</div>

<div>
  <Label htmlFor="email">Email</Label>
  <Input
    id="email"
    type="email"
    value={signupData.email}
    onChange={(e) =>
      setSignupData(prev => ({ ...prev, email: e.target.value }))
    }
    placeholder="john@example.com"
    required
  />
  {errors.email && (
    <p className="text-red-500 text-sm mt-1">{errors.email}</p>
  )}
</div>

                  {/* Doctor-specific fields */}
                  {selectedRole === "DOCTOR" && (
  <>
    <div>
      <Label htmlFor="specialty">Specialty</Label>
      <Select
        value={signupData.specialty}
        onValueChange={(value) =>
          setSignupData(prev => ({ ...prev, specialty: value }))
        }
      >
        <SelectTrigger>
          <SelectValue placeholder="Select your specialty" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Cardiology">Cardiology</SelectItem>
          <SelectItem value="Dermatology">Dermatology</SelectItem>
          <SelectItem value="Neurology">Neurology</SelectItem>
          <SelectItem value="Orthopedics">Orthopedics</SelectItem>
          <SelectItem value="Pediatrics">Pediatrics</SelectItem>
          <SelectItem value="Psychiatry">Psychiatry</SelectItem>
          <SelectItem value="General Medicine">General Medicine</SelectItem>
          <SelectItem value="Other">Other</SelectItem>
        </SelectContent>
      </Select>
      {errors.specialty && (
        <p className="text-red-500 text-sm mt-1">{errors.specialty}</p>
      )}
    </div>

    <div>
      <Label htmlFor="clinicLocation">Clinic Location</Label>
      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        <Input
          id="clinicLocation"
          value={signupData.clinicLocation}
          onChange={(e) =>
            setSignupData(prev => ({
              ...prev,
              clinicLocation: e.target.value,
            }))
          }
          placeholder="City, State, Country"
          className="pl-10"
          required
        />
      </div>
      {errors.clinicLocation && (
        <p className="text-red-500 text-sm mt-1">
          {errors.clinicLocation}
        </p>
      )}
    </div>
  </>
)}

                  {/* Patient-specific fields */}
                  {selectedRole === "PATIENT" && (
  <div>
    <Label htmlFor="location">Location</Label>
    <div className="relative">
      <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
      <Input
        id="location"
        value={signupData.location}
        onChange={(e) =>
          setSignupData(prev => ({ ...prev, location: e.target.value }))
        }
        placeholder="City, State, Country"
        className="pl-10"
        required
      />
    </div>
    {errors.location && (
      <p className="text-red-500 text-sm mt-1">{errors.location}</p>
    )}
  </div>
)}

                  {/* Password fields */}
<div>
  <Label htmlFor="password">Password</Label>
  <div className="relative">
    <Input
      id="password"
      type={showSignupPassword ? "text" : "password"}
      value={signupData.password}
      onChange={(e) =>
        setSignupData(prev => ({ ...prev, password: e.target.value }))
      }
      placeholder="Create a password"
      required
    />
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
      onClick={() => setShowSignupPassword(!showSignupPassword)}
    >
      {showSignupPassword ? (
        <EyeOff className="h-4 w-4" />
      ) : (
        <Eye className="h-4 w-4" />
      )}
    </Button>
  </div>
  {errors.password && (
    <p className="text-red-500 text-sm mt-1">{errors.password}</p>
  )}
</div>

<div>
  <Label htmlFor="confirmPassword">Confirm Password</Label>
  <Input
    id="confirmPassword"
    type="password"
    value={signupData.confirmPassword}
    onChange={(e) =>
      setSignupData(prev => ({
        ...prev,
        confirmPassword: e.target.value,
      }))
    }
    placeholder="Confirm your password"
    required
  />
  {errors.confirmPassword && (
    <p className="text-red-500 text-sm mt-1">
      {errors.confirmPassword}
    </p>
  )}
</div>

                  <Button type="submit" className="w-full" disabled={isLoading || !selectedRole}>
                    {isLoading ? "Creating account..." : "Create Account"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>By continuing, you agree to our Terms of Service and Privacy Policy</p>
        </div>
      </div>
    </div>
  );
}
