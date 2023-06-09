<template>
    <div>
        <!-- 预计取餐时间 -->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <validation-observer #default="{ invalid }">
                <LineTitle :title="$t('estimatedPickupTime')"></LineTitle>
                <validation-provider #default="{ errors }" vid="estimatesTime" :name="$t('estimatesTime')"
                    rules="positive|integer">
                    <div>
                        <b-input-group :append="$t('minutes')" class="input-group-merge w-112 mt-2">
                            <!--时长-->
                            <b-form-input type="number" id="estimatesTime" v-model="propertyPrarms.estimatesTime"
                                :placeholder="$t('duration')" />
                        </b-input-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </div>
                </validation-provider>
                <!--保存-->
                <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveTakePackTime">{{ $t('save')
                }}</b-button>
            </validation-observer>
        </div>

        <!-- 商家接单方式 -->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('merchantsTakeOrdersMethods')"></LineTitle>
            <b-form-group class="mt-16">
                <b-form-radio-group v-model="propertyPrarms.autoAccept"
                    :options="takeOrdersMethodsOptions"></b-form-radio-group>
            </b-form-group>
            <div class="color999" v-show="propertyPrarms.autoAccept === 1">自动接单为客户下单后，商家不需要确认订单，直接把订单下发给厨房</div>
            <div class="color999" v-show="propertyPrarms.autoAccept === 0">手动接单为客户下单后，商家需要手动确认下单后，才会把订单下发给厨房</div>
            <b-button class="w-94 mt-2" variant="primary" @click="saveAutoAccept">{{ $t('save') }}</b-button>
        </div>
        <!-- 单号管理 -->
        <div class="default-card mt-1 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <validation-observer #default="{ invalid }">
                <LineTitle :title="$t('numberManage')"></LineTitle>
                <div class="d-flex align-items-center mt-2">
                    <div class="color333 mr-1">{{ $t('numberManageTip') }}</div>
                    <validation-provider #default="{ errors }" :name="$t('startNum')" rules="positive|integer|between:1,999">
                        <b-form-input class="w-112" id="startNum" type="number" v-model="propertyPrarms.startNum"
                            placeholder="1~999" />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
                <!--保存-->
                <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveIntervalBtn">{{ $t('save')
                }}</b-button>
            </validation-observer>
        </div>

        <!-- 订单通知设备失败 -->
        <div class="default-card mt-1 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle title="订单通知设备失败"></LineTitle>
            <b-form-group class="color999 mt-1"
                label="当门店pad设备状态处于离线，或其他原因导致系统无法通知门店pad打印小票的时候，系统将会根据您配置的电话号码、邮箱给您及时发送订单信息">
                <b-form-tags no-outer-focus class="pt-1">
                    <template v-slot="{ removeTag }">
                        <span class="mr-2">短信</span>
                        <b-button variant="outline-primary" @click="mobileBtn(1)"><feather-icon icon="PlusIcon" size="16"
                                class="mr-1" />添加电话</b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeMobile.length >= 1"
                            @click="mobileBtn(2)">编辑</b-button>
                        <ul class="list-inline d-block mt-1" v-if="propertyPrarms.noticeMobile">
                            <li v-for="(tag, index) in propertyPrarms.noticeMobile" :key="index" class="list-inline-item">
                                <el-tag :key="index">
                                    {{ tag.mobile }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
            </b-form-group>
            <b-form-group class="color999 mt-1">
                <b-form-tags no-outer-focus class="pt-1">
                    <template v-slot="{ removeTag }">
                        <span class="mr-2">邮箱</span>
                        <b-button variant="outline-primary" @click="emilBtn(1)"><feather-icon icon="PlusIcon" size="16"
                                class="mr-1" />添加邮箱</b-button>
                        <b-button variant="outline-primary" class="ml-1" v-if="propertyPrarms.noticeEmail.length >= 1"
                            @click="emilBtn(2)">编辑</b-button>
                        <ul class="list-inline d-block mt-1">
                            <li v-for="(tag, index) in propertyPrarms.noticeEmail" :key="index" class="list-inline-item">
                                <el-tag :key="index" @close="removeTag(tag)">
                                    {{ tag.email }}
                                </el-tag>
                            </li>
                        </ul>
                    </template>
                </b-form-tags>
            </b-form-group>


        </div>
        <NoticeFailModal ref="OrderNoticeFail" :tableColumns="tableColumns"></NoticeFailModal>
        <NoticeFailModal ref="OrderNoticeFail2" :tableColumns="tableColumns"></NoticeFailModal>
    </div>
</template>
<script>
import {
    order_base_get,
    order_base_post
} from '@/api/modules/order'
import { mapState } from 'vuex'

import NoticeFailModal from './NoticeFailModal.vue'

export default {
    components: {
        NoticeFailModal
    },
    data() {
        return {
            propertyPrarms: {
                estimatesTime: 20,
                autoAccept: 1,
                startNum: '',
                noticeMobile: '',
                noticeEmail: ''
            },
            takeOrdersMethodsOptions: [
                { text: '自动接单', value: 1 },
                { text: '手动接单', value: 0 }
            ],
            tableColumns: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),

    },

    mounted() {
        this.getOrderBase()
    },
    methods: {
        //获取基础设置
        getOrderBase() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            order_base_get({
                ...params
            }).then(res => {
                this.propertyPrarms = res
                res.noticeMobile = res.noticeMobile ? JSON.parse(res.noticeMobile) : []
                res.noticeEmail = res.noticeEmail ? JSON.parse(res.noticeEmail) : []
                console.log(res.noticeMobile.length, 'res.noticeMobile', res.noticeEmail);
            }).catch(err => { })
        },
        //保存单号
        saveIntervalBtn() {
            let data = {
                startNum: Number(this.propertyPrarms.startNum),
                merchantId: this.userInfo.merchantId
            }
            this.$bus.$emit('confirmModal', {
                visible: true,
                //确认单号
                content: '如果您今天已经有了订单，则该规则将于第二天生效',
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true)
                    order_base_post(data).then(res => {
                        showSubmitLoading(false)
                        this.$message.success()
                        this.getOrderBase()
                        hideModal()
                    }).catch(err => { })
                }
            })
        },

        //预计取餐时间
        saveTakePackTime() {
            let data = {
                estimatesTime: this.propertyPrarms.estimatesTime,
                merchantId: this.userInfo.merchantId
            }
            order_base_post(data).then(res => {
                this.$message.success()
            })
        },
        //自动接单
        saveAutoAccept() {
            let data = {
                autoAccept: this.propertyPrarms.autoAccept,
                merchantId: this.userInfo.merchantId
            }
            order_base_post(data).then(res => {
                this.$message.success()
            })
        },

        //添加电话
        mobileBtn(val) {
            val === 1 ? this.$refs.OrderNoticeFail.title = '添加电话' : this.$refs.OrderNoticeFail.title = '编辑电话'
            this.tableColumns = [{ key: 'mobile', label: '电话号码' }, { key: 'actions', label: '' }]
            this.$refs.OrderNoticeFail.visible = true
            this.$refs.OrderNoticeFail.getTableList()
        },
        //添加邮箱
        emilBtn(val) {
            val === 1 ? this.$refs.OrderNoticeFail2.title = '添加邮箱' : this.$refs.OrderNoticeFail2.title = '编辑邮箱'
            this.tableColumns = [{ key: 'email', label: '邮箱' }, { key: 'actions', label: '' }]
            this.$refs.OrderNoticeFail2.visible = true
            this.$refs.OrderNoticeFail2.getTableList()
        },

    }
}

</script>
<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>