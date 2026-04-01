<template>
    <div class="personal">
        <NavBar :title="$t('personalInformation')"></NavBar>
        <Header></Header>
        <div class="personal--content">
            <div class="personal--content--nameWrp mb-30">
                <input type="text" class="personal--content--nameWrp--input" :placeholder="$t('firstName')" v-model="form.firstName" />
                <div class="personal--content--nameWrp--line"></div>
                <input type="text" class="personal--content--nameWrp--input" :placeholder="$t('lastName')" v-model="form.lastName" />
            </div>
            <div class="personal--content--genderWrp mb-30">
                <div class="personal--content--genderWrp--label">{{ $t('gender') }}</div>
                <div class="personal--content--genderWrp--content">
                    <div class="personal--content--genderWrp--content--item" v-for="item in sexRange" :key="item.value" @click="changeSex(item)" :class="{ active: item.value === form.sex }">
                        {{ $t(item.label) }}
                    </div>
                </div>
            </div>
            <div class="personal--content--emailWrp mb-30">
                <input type="text" class="personal--content--emailWrp--input" :placeholder="$t('emailPlaceholder')" v-model="form.email" />
            </div>
            <div class="personal--content--birthdayWrp mb-30">
                <div class="personal--content--birthdayWrp--input" @click="openDatePicker">
                    <span class="text" :class="{ noSelect: !form.birthday }">{{ form.birthday ? dayjs(form.birthday).format('MM-DD-YYYY') : $t('birthdayPlaceholder') }}</span>
                    <img class="icon" src="@/assets/images/common/icon_right.png" alt="right arrow icon" />
                </div>
                <van-popup v-model:show="dateShow" position="bottom" round>
                    <van-date-picker
                        v-model="birthdayPickerValue"
                        :min-date="birthdayMinDate"
                        :max-date="birthdayMaxDate"
                        :confirm-button-text="$t('confirm')"
                        :cancel-button-text="$t('cancel')"
                        @confirm="changeDate"
                        @cancel="dateShow = false"
                    />
                </van-popup>
            </div>
            <div class="personal--content--saveBtn" @click="updateUserInfo">
                {{ $t('save') }}
            </div>
        </div>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
    </div>
</template>

<script>
import { userUpdateDetail } from '@/api/modules/mine.js';
import Header from './components/Header.vue';
import { genderFilter } from '@/utils/filter.js';
import { zoneDate, intlDateTimeFormat } from '@/utils/time.js';
import dayjs from 'dayjs';
import { useMainStore } from '@/store'
export default {
    components: {
        Header
    },
    data() {
        return {
            sexRange: [
                {
                    label: this.$t('man'),
                    value: 1
                },
                {
                    label: this.$t('woman'),
                    value: 2
                },
                {
                    label: this.$t('Confidential'),
                    value: 3
                }
            ],
            form: {
                firstName: '',
                lastName: '',
                sex: ''
            },
            dateShow: false,
            birthdayPickerValue: []
        };
    },
    created() {
        this.initData();
    },
    computed: {
        mId() { return useMainStore().mId },
        userInfo() { return useMainStore().userInfo },
        merchantInfo() { return useMainStore().merchantInfo },
        birthday() {
            if (this.form.birthday) {
                return this.form.birthday;
            }
            return this.$t('birthday');
        },
        birthdayMinDate() {
            return new Date(1920, 0, 1);
        },
        birthdayMaxDate() {
            return new Date();
        },
        email() {
            if (this.userInfo.email) {
                return this.userInfo.email;
            }
            return this.$t('bind');
        },
        gender() {
            return genderFilter(this.userInfo.sex);
        }
    },
    filters: {
        genderFilter
    },
    methods: {
        dayjs,
        setUserInfo(...args) { return useMainStore().setUserInfo(...args) },
        getUserDetail(...args) { return useMainStore().getUserDetail(...args) },
        initData() {
            this.form = JSON.parse(JSON.stringify(this.userInfo));
            const date = this.form.birthday ? dayjs(this.form.birthday) : dayjs();
            this.birthdayPickerValue = [date.format('YYYY'), date.format('MM'), date.format('DD')];
        },
        openDatePicker() {
            const date = this.form.birthday ? dayjs(this.form.birthday) : dayjs();
            this.birthdayPickerValue = [date.format('YYYY'), date.format('MM'), date.format('DD')];
            this.dateShow = true;
        },
        changeDate({ selectedValues }) {
            const [year, month, day] = selectedValues || [];
            if (!year || !month || !day) {
                this.dateShow = false;
                return;
            }
            this.form.birthday = dayjs(`${year}-${month}-${day}`).valueOf();
            this.dateShow = false;
        },
        changeSex(res) {
            // 解构出选中下标
            // const { value } = res.detail;
            // // 通过下标获取对应的value
            // let [{ value: sex }] = this.sexRange.filter((v, index) => index === value);
            // // 调用修改用户信息的接口
            // this.updateUserInfo(
            //     {
            //         sex
            //     },
            //     'sex'
            // );
            this.form.sex = res.value;
        },
        toPage(url) {
            this.$router.push(url);
        },
        /** 验证表单 */
        validateForm() {
            // 验证firstName必填
            if (!this.form.firstName || this.form.firstName.trim() === '') {
                this.$toast(this.$t('firstNameRequired'));
                return false;
            }

            // 验证邮箱格式
            if (this.form.email && this.form.email.trim() !== '') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(this.form.email)) {
                    this.$toast(this.$t('enterValidEmail'));
                    return false;
                }
            }

            return true;
        },
        /** 修改用户信息 */
        async updateUserInfo(data, field) {
            // 先进行表单验证
            if (!this.validateForm()) {
                return;
            }
            try {
                // 解构出需要的参数
                const { birthday, email, merchantId, sex, id, firstName, lastName } = this.form;
                // 赋值给请求参数
                const body = {
                    merchantId,
                    userId: id,
                    birthday: birthday ? dayjs(birthday).format('YYYY-MM-DD HH:mm:ss') : '',
                    sex,
                    firstName,
                    email,
                    lastName
                };
                // 修改参数
                const res = await userUpdateDetail(body);
                if (res.code === '200') {
                    uni.showToast({
                        title: this.$t('modificationSuccess')
                    });
                    // 修改vuex中用户信息
                    await this.getUserDetail();
                    // this.historyBack()
                    this.$router.back();
                }
            } catch (e) {
                //TODO handle the exception
                console.log('修改失败');
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.personal {
    width: 100%;
    display: flex;
    flex-direction: column;
    height: 100vh;

    &--content {
        width: 100%;
        height: 100%;
        background-color: #ffffff;
        flex: 1;
        margin-top: -15px;
        border-radius: 15px;
        padding: 20px;
        box-sizing: border-box;

        &--nameWrp {
            width: 100%;
            height: 50px;
            display: flex;
            border: 1px solid #c8c8c8;
            align-items: center;
            border-radius: 15px;

            &--input {
                flex: 1;
                margin-left: 15px;
            }

            &--line {
                width: 1px;
                height: 60%;
                background-color: #d3d3d3;
            }
        }

        &--genderWrp {
            &--label {
                font-size: 14px;
                color: #333;
                margin: 0 0 10px 10px;
            }

            &--content {
                display: flex;
                flex-direction: row;
                align-items: center;

                &--item {
                    font-size: 14px;
                    color: #333;
                    margin-right: 10px;
                    padding: 13.8px 24.8px;
                    box-sizing: border-box;
                    background-color: #f5f5f8;
                    border-radius: 10px;
                    cursor: pointer;
                }

                .active {
                    background-color: #ffffff;
                    color: #7469f4;
                    border: 1px solid #d4d0ff;
                }
            }
        }

        &--emailWrp {
            &--input {
                width: 100%;
                height: 50px;
                border: 1px solid #c8c8c8;
                border-radius: 15px;
                padding: 0 15px;
                box-sizing: border-box;
            }
        }

        &--birthdayWrp {
            &--input {
                width: 100%;
                height: 50px;
                border: 1px solid #c8c8c8;
                border-radius: 15px;
                padding: 0 15px;
                box-sizing: border-box;
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: #333;

                .text {
                    font-size: 15px;
                    color: #333;
                }

                .icon {
                    width: 16px;
                    height: 16px;
                }
            }
        }

        &--saveBtn {
            width: 100%;
            height: 50px;
            background-color: #7469f4;
            color: #fff;
            font-size: 18px;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 30px;
            cursor: pointer;
            margin-top: 182.5px;
        }
    }
}

.mb-30 {
    margin-bottom: 15px;
}

.danger {
    color: #ff3a3a;
}

.noSelect {
    color: #999 !important;
    font-size: 16px !important;
}
</style>
