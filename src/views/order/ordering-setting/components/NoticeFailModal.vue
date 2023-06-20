<template>
    <Modal v-model="visible" :title="title" @confirm="addMobileConfirm" @cancel="visible = false">
        <div class="p-lg-20 p-md-20">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <validation-observer ref="modalTable" #default="{ invalid }">
                        <b-table v-show="tableList.length" class="border-e6e6e6 w-100" :items="tableList" responsive="lg"
                            :fields="tableColumns" primary-key="id" hover>
                            <template #cell(mobile)="{ item }">
                                <validation-provider #default="{ errors }" vid="mobile" :name="$t('mobile')"
                                    rules="required|length:10">
                                    <b-form-input id="mobile" type="number" v-model="item.mobile"
                                        :placeholder="$t('placeholder.inputMobile')"
                                        onkeyup="value = value.replace(/[^\d]/g, '')" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>

                            </template>
                            <template #cell(email)="{ item }">
                                <validation-provider #default="{ errors }" vid="email" :name="$t('email')"
                                    rules="required|email">
                                    <b-form-input id="email" v-model="item.email"
                                        :placeholder="$t('placeholder.inputEmail')" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </template>
                            <template #cell(actions)="{ item, index }">
                                <div class="ws-noWrp">
                                    <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(index)">{{
                                        $t('delete') }}
                                    </b-button>
                                </div>
                            </template>
                        </b-table>
                    </validation-observer>
                </b-col>
            </b-row>
            <b-button class="px-40" variant="outline-primary" @click="addNewFun">
                {{ $t('addOption') }}
            </b-button>
        </div>
    </Modal>
</template>

<script>
import {
    order_base_get,
    order_base_post
} from '@/api/modules/order'
import { mapState } from 'vuex'
import { ValidationProvider, ValidationObserver } from 'vee-validate'
import { required, email } from '@validations'
export default {
    props: {
        tableColumns: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            tableList: [],
            title: ''


        };
    },
    computed: {
        ...mapState('user', ['userInfo']),

    },
    methods: {
        //获取基础设置
        getTableList() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            order_base_get({
                ...params

            }).then(res => {
                if (this.title.includes(this.$t('phoneNumber'))) {
                    if (res.noticeMobile) {
                        this.tableList = typeof JSON.parse(res.noticeMobile) == 'object' ? JSON.parse(res.noticeMobile) : []
                    } else {
                        this.tableList = []
                    }
                } else {
                    if (res.noticeEmail) {
                        this.tableList = typeof JSON.parse(res.noticeEmail) == 'object' ? JSON.parse(res.noticeEmail) : []
                    } else {
                        this.tableList = []
                    }
                }
            }).catch(err => { })
        },
        //保存
        addMobileConfirm({ hideModal, showSubmitLoading }) {
            let data = {
                merchantId: this.userInfo.merchantId,
            }
            this.$refs.modalTable.validate().then(success => {
                if (!success) {
                    return
                }

                if (this.title.includes(this.$t('phoneNumber'))) {
                    const newtabLength = new Set(this.tableList.map(item => item.mobile)).size
                    if (this.tableList.length > newtabLength) {
                        this.$message.show({
                            title: this.$t('phoneRepeat'),
                            icon: 'none',
                            variant: 'secondary'
                        })
                        return
                    }
                    showSubmitLoading(true)
                    order_base_post({
                        ...data,
                        noticeMobile: JSON.stringify(this.tableList)
                    }).then(res => {
                        showSubmitLoading(false)
                        this.$message.success()
                        hideModal()
                        this.$parent.getMobileEmail()
                    }).catch(err => {

                    })
                } else {
                    const newtabLength = new Set(this.tableList.map(item => item.email)).size
                    if (this.tableList.length > newtabLength) {
                        this.$message.show({
                            title: this.$t('emailRepeat'),
                            icon: 'none',
                            variant: 'secondary'
                        })
                        return
                    }
                    showSubmitLoading(true)
                    order_base_post({
                        ...data,
                        noticeEmail: JSON.stringify(this.tableList)
                    }).then(res => {
                        showSubmitLoading(false)
                        this.$message.success()
                        hideModal()
                        this.$parent.getMobileEmail()
                    }).catch(err => {

                    })
                }
            })
        },
        addNewFun() {
            if (this.title.includes(this.$t('phoneNumber'))) {
                this.tableList.push({
                    mobile: '',
                })
            } else {
                this.tableList.push({
                    email: '',
                })
            }

        },
        deleteFun(index) {
            this.tableList.splice(index, 1)
        },

    }
}


</script>