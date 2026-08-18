import { Check, ChevronsUpDown, X } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { UserLite } from '@/api/hooks/useUserApi';
import { Button } from '@/components/shadcn/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/shadcn/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover';
import { cn } from '@/utils/common';

interface UserAdminSearchComboboxProps {
  users: UserLite[];
  selectedUser: UserLite | null;
  onSelect: (user: UserLite | null) => void;
  disabled?: boolean;
}

export const UserAdminSearchCombobox: React.FC<UserAdminSearchComboboxProps> = ({
  users,
  selectedUser,
  onSelect,
  disabled,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center w-2xl gap-x-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled}
          >
            {selectedUser
              ? `${selectedUser.firstName} ${selectedUser.lastName} (${selectedUser.email})`
              : t('reservation.organizerSelect')}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-lg p-0" align="start">
          <Command>
            <CommandInput placeholder={t('reservation.organizerSearch')} />
            <CommandList>
              <CommandEmpty>{t('reservation.organizerNotFound')}</CommandEmpty>
              <CommandGroup>
                {users.map(user => (
                  <CommandItem
                    key={user.id}
                    value={`${user.firstName} ${user.lastName} ${user.email}`}
                    onSelect={() => {
                      onSelect(user.id === selectedUser?.id ? null : user);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-5 w-5',
                        selectedUser?.id === user.id ? 'opacity-100 text-green-600' : 'opacity-0'
                      )}
                    />
                    <div>
                      <p className="font-medium">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedUser && (
        <Button
          variant="purple"
          size="icon"
          onClick={() => onSelect(null)}
          disabled={disabled}
          aria-label="Clear selection"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};
