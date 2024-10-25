import { timeCount } from '@/utils/time';

export const shortcuts = [
    {
        text: 'today',
        value: 'today',
        getTime: function () {
            // picker.$emit('pick', timeCount(0, 1))
            return timeCount(0, 1);
        }
    },
    {
        text: 'yesterday',
        value: 'yesterday',
        getTime: function () {
            // picker.$emit('pick', timeCount(1, 2))
            return timeCount(1, 2);
        }
    },
    {
        text: 'sevenDays',
        value: 'sevenDays',
        getTime: function () {
            // picker.$emit('pick', timeCount(0, 7))
            return timeCount(0, 7);
        }
    },
    {
        text: 'week',
        value: 'week',
        getTime: function () {
            const day = new Date().getDay(); // 返回0-6,0表示周日
            // picker.$emit('pick', timeCount(day - 7, day))
            return timeCount(day - 7, day);
        }
    },
    {
        text: 'lastWeek',
        value: 'lastWeek',
        getTime: function () {
            const day = new Date().getDay(); // 返回0-6,0表示周日
            // picker.$emit('pick', timeCount(day, day + 7))
            return timeCount(day, day + 7);
        }
    },
    {
        text: 'mouth',
        value: 'mouth',
        getTime: function () {
            const nowMonth = new Date().getMonth(); // 当前月
            const nowYear = new Date().getFullYear(); // 当前年
            const start = new Date(nowYear, nowMonth, 1);
            const end = new Date(nowYear, nowMonth + 1, 0);
            end.setHours(23, 59, 59, 999);
            // picker.$emit('pick', [start, end])
            return [start, end];
        }
    },
    {
        text: 'lastMouth',
        value: 'lastMouth',
        getTime: function () {
            let nowMonth = new Date().getMonth(); // 当前月
            let nowYear = new Date().getFullYear(); // 当前年
            if (nowMonth === 0) {
                nowMonth = 12;
                nowYear = nowYear - 1;
            }
            if (nowMonth < 10) {
                nowMonth = '0' + nowMonth;
            }
            const start = new Date(nowYear, nowMonth - 1, 1);
            const end = new Date(nowYear, nowMonth, 0);
            end.setHours(23, 59, 59, 999);
            // picker.$emit('pick', [start, end])
            return [start, end];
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
