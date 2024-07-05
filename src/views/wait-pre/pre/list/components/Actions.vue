<template>
    <!--新建预约-->
    <Modal v-model="visible" :title="modalTitle" @confirm="confirmFun" @cancel="visible = false">
        <b-row class="justify-content-center mb-20">
            <b-col lg="6" md="12" sm="12">
                <b-form>
                    <!--来源渠道-->
                    <!-- <b-form-group :label="$t('source')">
                        <div class="d-flex">
                            <CheckBtn
                              :active="item.active"
                              @click="sourceChange(index)"
                              v-for="(item, index) in sourceArr" :key="index">
                              {{item.label}}
                            </CheckBtn>
                            {{curSource.label}}
                        </div>
                    </b-form-group> -->
                    <!--到店时间-->
                    <b-form-group :label="$t('reserveMealTime')">
                        <flat-pickr v-model="form.reservationTime" :config="pickerConfig" class="form-control" />
                    </b-form-group>
                    <!--预约桌台-->
                    <b-form-group :label="$t('preTable')">
                        <b-form-input v-model="form.tableName" :placeholder="$t('preTable')" readonly />
                    </b-form-group>
                    <!--客户名称-->
                    <b-form-group :label="$t('customerName')" :aria-required="true">
                        <b-form-input v-model="form.customerName" :placeholder="$t('customerName')" />
                    </b-form-group>
                    <!--就餐人数-->
                    <b-form-group :label="$t('numberDiners')">
                        <b-form-input v-model="form.customerNum" type="number" :placeholder="$t('numberDiners')" />
                    </b-form-group>
                    <!--客户电话-->
                    <b-form-group :label="$t('customerTelephone')">
                        <b-form-input v-model="form.mobile" type="number" :placeholder="$t('customerTelephone')" />
                    </b-form-group>

                    <!--预估就餐时长-->
                    <!-- <b-form-group :label="$t('mealTime')">
                        <AppendInput :classArr="['w-136', 'input-group-merge']" :appendVal="$t('minutes')" v-model="form.useTime"></AppendInput>
                    </b-form-group> -->
                    <!--备注-->
                    <b-form-group :label="$t('remark')">
                        <b-form-textarea v-model="form.remark" :placeholder="$t('remark')" rows="3" />
                    </b-form-group>
                </b-form>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import flatPickr from 'vue-flatpickr-component';
import CheckBtn from '@/components/CheckBtn/CheckBtn';
import { mapState } from 'vuex';
import { add_new_pre, get_reservation_detail, update_reservation } from '@/api/modules/pre';
import { timeStamp, setDateTimeZone } from '@/utils/time';
export default {
    components: {
        flatPickr,
        CheckBtn
    },
    props: {
        actionType: {
            type: String,
            default: 'add'
        },
        rid: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            //当前的来源渠道
            curSource: {},
            form: {
                reservationTime: Date.timeZoneNow(),
                customerName: '',
                customerNum: '',
                mobile: '',
                tableName: '',
                remark: '',
                useTime: ''
            },
            pickerConfig: {
                enableTime: true,
                // dateFormat: 'U',//data变成时间戳
                altFormat: 'Y-m-d h:i K', //选择时显示的时间
                dateFormat: 'Y-m-d h:i K',
                defaultDate: setDateTimeZone(Date.now()),
                disable: [{ from: '2020-01-25', to: '2020-01-30' }],
                static: true
                // allowInput: true,
                // altInput: true
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('pre', ['sourceOption']),
        modalTitle() {
            return this.actionType === 'add' ? this.$t('newReservation') : this.$t('editReservation');
        }
    },
    watch: {
        rid(newVal) {
            if (this.actionType === 'add') {
                return;
            }
            get_reservation_detail({ rId: newVal }).then((res) => {
                for (let key in res) {
                    if (key === 'tableName') {
                        this.form[key] = this.setPreTable(res[key]);
                    } else if (key === 'reservationTime') {
                        this.form[key] = Date.setDateTimeZone(res[key]);
                    } else {
                        this.form[key] = res[key] || '';
                    }
                }
                this.curSource = this.sourceOption.find((item) => item.value == res.joinType);
            });
        }
    },
    methods: {
        // sourceChange(index) {
        //   this.sourceArr = this.sourceArr.map((item, i) => {
        //     item.active = false
        //     if (index === i) {
        //       item.active = true
        //     }
        //     return item
        //   })
        // },
        confirmFun() {
            const { form } = this;
            let params = {
                mobile: form.mobile,
                merchantId: this.userInfo.merchantId,
                customerNum: form.customerNum,
                remark: form.remark,
                reservationTime: typeof form.reservationTime === 'number' ? Date.getDateTimeZone(form.reservationTime) : Date.getDateTimeZone(timeStamp(form.reservationTime))
            };
            if (this.actionType === 'add') {
                params.openSmsPush = 1;
                params.username = form.customerName;
                this.addNewPreFun(params);
            } else {
                params.customerName = form.customerName;
                params.rid = this.rid;
                this.editPreFun(params);
            }
        },
        addNewPreFun(params) {
            add_new_pre(params).then(() => {
                this.visible = false;
                let pagination = {
                    pageSize: 20,
                    pageNum: 1
                };
                this.$bus.$emit('updatePreList', pagination);
                this.$message.success();
            });
        },
        editPreFun(params) {
            update_reservation(params).then(() => {
                this.visible = false;
                this.$message.success();
                this.$bus.$emit('updatePreList');
            });
        },
        setPreTable(tables) {
            try {
                // 尝试将字符串转换为数组
                const parsedTables = JSON.parse(tables);

                if (Array.isArray(parsedTables) && parsedTables.length > 0) {
                    // 如果转换后的结果是数组且不为空，则将数组转化为逗号间隔的字符串
                    return parsedTables.join('/');
                } else if (typeof parsedTables === 'string' && parsedTables.trim() !== '') {
                    // 如果转换后的结果是非空字符串，则原样返回
                    return parsedTables;
                } else {
                    // 对于空数组或空字符串，返回 "--"
                    return '';
                }
            } catch (error) {
                // 如果解析失败，说明 tables 本身就是普通字符串，直接返回
                if (typeof tables === 'string' && tables.trim() !== '') {
                    return tables;
                } else {
                    // 对于空字符串，返回 "--"
                    return '';
                }
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-flatpicker.scss';

::v-deep .input-group-text {
    color: #999999;
}
::v-deep .flatpickr-wrapper {
    width: 100%;
}
</style>
