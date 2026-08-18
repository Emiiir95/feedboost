import { Icon } from '../../icons/Icon';
import { user } from '../../data/config';

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}

export function UserAccount() {
  return (
    <div className="sb-user">
      <span className="sb-user__avatar">{initials(user.name)}</span>
      <div className="sb-user__text">
        <span className="sb-user__name">{user.name}</span>
        <span className="sb-user__email">{user.email}</span>
      </div>
      <button className="sb-iconbtn" type="button" aria-label="Se déconnecter">
        <Icon name="logout" size={18} />
      </button>
    </div>
  );
}
