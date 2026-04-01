import { timeCount } from '@/utils/time';

export const shortcuts = [
    {
        text: 'today',
        value: 'today',
        getTime: function () {
            return timeCount(0, 1, 'day');
        }
    },
    {
        text: 'yesterday',
        value: 'yesterday',
        getTime: function () {
            return timeCount(1, 2, 'day');
        }
    },
    {
        text: 'sevenDays',
        value: 'sevenDays',
        getTime: function () {
            return timeCount(0, 7, 'day');
        }
    },
    {
        text: 'week',
        value: 'week',
        getTime: function () {
            const day = Date.zoneDate().day(); // 返回0-6,0表示周日
            return timeCount(day - 7, day);
        }
    },
    {
        text: 'lastWeek',
        value: 'lastWeek',
        getTime: function () {
            const day = Date.zoneDate().day(); // 返回0-6,0表示周日
            return timeCount(day, day + 7);
        }
    },
    {
        text: 'mouth',
        value: 'mouth',
        getTime: function () {
            return timeCount(0, 1, 'month');
        }
    },
    {
        text: 'lastMouth',
        value: 'lastMouth',
        getTime: function () {
            return timeCount(1, 2, 'month');
        }
    },
    {
        text: 'diy',
        value: 'diy',
        getTime: function () {
            return [];
        }
    }
];
