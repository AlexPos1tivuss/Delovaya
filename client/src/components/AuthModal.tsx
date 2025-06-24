import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useSimpleAuth } from "@/hooks/useSimpleAuth";
import { apiRequest } from "@/lib/queryClient";
import { 
  User, 
  Mail, 
  Lock, 
  Building, 
  Phone, 
  MapPin,
  UserPlus,
  LogIn
} from "lucide-react";

interface AuthModalProps {
  onClose: () => void;
}

interface UserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  organization: string;
  unp: string;
  phone: string;
  address: string;
}

export default function AuthModal({ onClose }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<UserData>({
    email: "",
    password: "",
    firstName: "",
    lastName: "",
    organization: "",
    unp: "",
    phone: "",
    address: ""
  });

  const { toast } = useToast();
  const { login, registerUser } = useSimpleAuth();

  const handleInputChange = (field: keyof UserData, value: string) => {
    setUserData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!userData.email || !userData.password) {
      toast({
        title: "Ошибка",
        description: "Email и пароль обязательны",
        variant: "destructive",
      });
      return false;
    }

    if (!isLogin) {
      const requiredFields = ['firstName', 'lastName', 'organization', 'unp', 'phone', 'address'];
      const emptyFields = requiredFields.filter(field => !userData[field as keyof UserData]);
      
      if (emptyFields.length > 0) {
        toast({
          title: "Ошибка",
          description: "Заполните все обязательные поля",
          variant: "destructive",
        });
        return false;
      }

      // Validate UNP (should be 9 digits)
      if (!/^\d{9}$/.test(userData.unp)) {
        toast({
          title: "Ошибка",
          description: "УНП должен содержать 9 цифр",
          variant: "destructive",
        });
        return false;
      }

      // Basic email validation
      if (!/\S+@\S+\.\S+/.test(userData.email) && userData.email !== "admin") {
        toast({
          title: "Ошибка",
          description: "Введите корректный email",
          variant: "destructive",
        });
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const success = await login(userData.email, userData.password);
        if (success) {
          toast({
            title: "Успешно!",
            description: "Вы вошли в систему",
          });
          onClose();
        } else {
          toast({
            title: "Ошибка",
            description: "Неверный email или пароль",
            variant: "destructive",
          });
        }
      } else {
        // Registration
        const newUser = await registerUser({
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          organization: userData.organization,
          unp: userData.unp,
          phone: userData.phone,
          address: userData.address,
          profileImageUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${userData.email}`,
          isAdmin: false
        });
        
        // Auto-login after registration
        const success = await login(userData.email, userData.password);
        if (success) {
          toast({
            title: "Успешно!",
            description: "Регистрация завершена, вы вошли в систему",
          });
          onClose();
        }
      }
    } catch (error: any) {
      toast({
        title: "Ошибка",
        description: error.message || "Произошла ошибка",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="bg-primary text-white p-6 -m-6 mb-6">
          <DialogTitle className="text-xl font-bold flex items-center">
            {isLogin ? (
              <>
                <LogIn className="w-6 h-6 mr-2" />
                Вход в систему
              </>
            ) : (
              <>
                <UserPlus className="w-6 h-6 mr-2" />
                Регистрация
              </>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Toggle Login/Register */}
          <div className="flex gap-2">
            <Button
              variant={isLogin ? "default" : "outline"}
              onClick={() => setIsLogin(true)}
              className="flex-1"
            >
              Вход
            </Button>
            <Button
              variant={!isLogin ? "default" : "outline"}
              onClick={() => setIsLogin(false)}
              className="flex-1"
            >
              Регистрация
            </Button>
          </div>

          {/* Login Form */}
          {isLogin && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email (или введите "admin" для администратора)</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={userData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="admin или user@example.com"
                    className="pl-10"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="password">Пароль</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    value={userData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Введите пароль"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Registration Form */}
          {!isLogin && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Имя *</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="firstName"
                      value={userData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      placeholder="Иван"
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="lastName">Фамилия *</Label>
                  <Input
                    id="lastName"
                    value={userData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Петров"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="email">Email *</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={userData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="user@example.com"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="password">Пароль *</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    value={userData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="Минимум 6 символов"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="organization">Организация *</Label>
                <div className="relative">
                  <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="organization"
                    value={userData.organization}
                    onChange={(e) => handleInputChange('organization', e.target.value)}
                    placeholder="ООО Компания"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="unp">УНП *</Label>
                <Input
                  id="unp"
                  value={userData.unp}
                  onChange={(e) => handleInputChange('unp', e.target.value.replace(/\D/g, '').slice(0, 9))}
                  placeholder="123456789"
                  maxLength={9}
                />
              </div>

              <div>
                <Label htmlFor="phone">Телефон *</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="phone"
                    value={userData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="+375 XX XXX-XX-XX"
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="address">Адрес *</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="address"
                    value={userData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="г. Минск, ул. Примерная, 1"
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            onClick={handleSubmit} 
            disabled={loading}
            className="w-full"
          >
            {loading ? "Загрузка..." : isLogin ? "Войти" : "Зарегистрироваться"}
          </Button>

          {/* Admin Info */}
          {isLogin && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Для администратора:</strong> введите "admin" в поле email и любой пароль
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}