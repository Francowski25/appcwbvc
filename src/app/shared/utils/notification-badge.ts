export function notificationBadge(type?: string): { label: string; style: string; icon: string; iconColor: string } {
  switch (type) {
    case 'VENCIDO':
      return {
        label: 'Vencido',
        style: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: 'pi pi-times-circle',
        iconColor: 'text-rose-500'
      };
    case 'POR_VENCER':
      return {
        label: 'Por vencer',
        style: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: 'pi pi-calendar-times',
        iconColor: 'text-amber-500'
      };
    case 'STOCK_MINIMO':
      return {
        label: 'Stock mínimo',
        style: 'bg-pink-50 text-pink-700 border-pink-200',
        icon: 'pi pi-exclamation-triangle',
        iconColor: 'text-pink-500'
      };
    default:
      return {
        label: type || 'Alerta',
        style: 'bg-slate-100 text-slate-600 border-slate-200',
        icon: 'pi pi-bell',
        iconColor: 'text-slate-400'
      };
  }
}
