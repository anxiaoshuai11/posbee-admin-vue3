<template>
    <div class="default-card timeWrp w-100 d-flex align-items-center justify-content-center flex-sm-column flex-xs-column flex-lg-row">
        <div class="title" @click="clickItemFun">Hi，{{ displayName }}</div>
        <div class="time d-flex align-items-center pl-lg-64 pr-lg-20 mt-xs-12 mt-sm-12 mt-md-12">
            <div class="time--item">{{ timeObj.hours }}</div>
            <div class="time--roundWrp">
                <div class="round"></div>
                <div class="round"></div>
            </div>
            <div class="time--item">{{ timeObj.min }}</div>
            <div class="time--roundWrp">
                <div class="round"></div>
                <div class="round"></div>
            </div>
            <div class="time--item">{{ timeObj.seconds }}</div>
        </div>
        <div class="date ml-sm-0 ml-xs-0 mt-sm-12 mt-xs-12 mt-md-12">
            <span class="color999">{{ setWeekText(timeObj.week) }}</span>
            <span class="color999 ml-24">{{ timeObj.day }}</span>
        </div>
    </div>
</template>

<script>
import { mapState } from 'vuex';

export default {
    data() {
        this.weekArr = [
            { week: '一', label: this.$t('Monday') },
            { week: '二', label: this.$t('Tuesday') },
            { week: '三', label: this.$t('Wednesday') },
            { week: '四', label: this.$t('Thursday') },
            { week: '五', label: this.$t('Friday') },
            { week: '六', label: this.$t('Saturday') },
            { week: '日', label: this.$t('Sunday') }
        ];
        return {
            clickCount: 0,
            timer: '',
            timer1: '',
            timeObj: {
                week: '',
                day: '',
                hours: '00',
                min: '00',
                seconds: '00'
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        displayName() {
            const username = (this.userInfo && this.userInfo.username ? String(this.userInfo.username) : '').trim();
            if (username) return username;
            return this.userInfo && this.userInfo.mobile ? this.userInfo.mobile : '';
        }
    },
    mounted() {
        clearInterval(this.timeInterval);
        this.timeInterval = setInterval(() => {
            this.timeObj.day = Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'YYYY-MM-DD' });
            this.timeObj.hours = Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'HH' });
            this.timeObj.min = Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'mm' });
            this.timeObj.seconds = Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'ss' });
            this.timeObj.week = Date.weekDay(Date.zoneDate());
        }, 1000);
    },
    methods: {
        setWeekText(week) {
            let obj = this.weekArr.find((obj) => week === obj.week);
            return obj ? obj.label : '';
        },
        // 多次点击弹出excelJson
        clickItemFun() {
            //非生产环境可以执行下面代码
            if (process.env.NODE_ENV === 'production') {
                return;
            }
            this.clickCount++;
            if (this.clickCount > 10) {
                this.clickCount = 0;
                this.$router.push({ name: 'excelJson' });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.timeWrp {
    /*display: flex;*/
    /*justify-content: center;*/
    padding: 4.28rem 0;

    .time {
        &--item {
            width: 4rem;
            height: 4rem;
            display: flex;
            justify-content: center;
            align-items: center;
            color: #695aff;
            font-size: 2rem;
            font-weight: bolder;
            background-color: #f9f7fe;
        }

        &--roundWrp {
            width: 1.4rem;
            height: inherit;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;

            .round {
                width: 0.28rem;
                height: 0.28rem;
                background-color: #cccccc;
                border-radius: 50%;
            }

            .round ~ .round {
                margin-top: 0.4rem;
            }
        }
    }
}

.date {
    color: #999999;
    font-size: 1.42rem;
    margin-left: 1.57rem;
}

.title {
    color: #333333;
    font-weight: bolder;
    font-size: 2rem;
}
</style>
