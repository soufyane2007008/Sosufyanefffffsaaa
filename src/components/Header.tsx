import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, Moon, Sun, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUISettingsStore } from '@/store/useUISettingsStore';
import { useAdminStore } from '@/store/useAdminStore';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function Header() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme, setLanguage } = useUISettingsStore();
  const { setAdminAuthenticated } = useAdminStore();
  const navigate = useNavigate();

  const [logoClicks, setLogoClicks] = useState(0);
  const [isSecretDialogOpen, setIsSecretDialogOpen] = useState(false);
  const [secretPassword, setSecretPassword] = useState('');

  const handleLogoClick = () => {
    const newClicks = logoClicks + 1;
    setLogoClicks(newClicks);
    if (newClicks >= 7) {
      setIsSecretDialogOpen(true);
      setLogoClicks(0);
    }
  };

  const handleSecretSubmit = () => {
    if (secretPassword === '200759') {
      setIsSecretDialogOpen(false);
      setSecretPassword('');
      setAdminAuthenticated(true);
      navigate('/admin');
    } else {
      alert('Incorrect password');
    }
  };

  const changeLanguage = (lang: 'en' | 'ar' | 'zh') => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span
            className="font-bold text-xl cursor-pointer bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"
            onClick={handleLogoClick}
          >
            Souftools
          </span>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Settings className="h-5 w-5" />
                <span className="sr-only">Settings</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{t('settings')}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={toggleTheme}>
                {theme === 'dark' ? (
                  <Sun className="mr-2 h-4 w-4" />
                ) : (
                  <Moon className="mr-2 h-4 w-4" />
                )}
                <span>{theme === 'dark' ? t('lightMode') : t('darkMode')}</span>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Globe className="mr-2 h-4 w-4" />
                  <span>{t('language')}</span>
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => changeLanguage('en')}>
                      English
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage('ar')}>
                      العربية
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeLanguage('zh')}>
                      中文
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={isSecretDialogOpen} onOpenChange={setIsSecretDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Admin Access</DialogTitle>
            <DialogDescription>
              Enter the secret password to access the admin panel.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="password" className="text-right">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                value={secretPassword}
                onChange={(e) => setSecretPassword(e.target.value)}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" onClick={handleSecretSubmit}>
              Enter
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
