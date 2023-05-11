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
                                    rules="required">
                                    <b-form-input id="mobile" v-model="item.mobile" placeholder="输入电话号码" />
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>

                            </template>
                            <template #cell(emil)="{ item }">
                                <validation-provider name="email" rules="required|email">
                                    <b-form-input name="email" v-model="item.emil" placeholder="输入邮箱" />
                                </validation-provider>
                            </template>
                            <template #cell(actions)="{ item, index }">
                                <div class="ws-noWrp">
                                    <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(index)">删除
                                    </b-button>
                                </div>
                            </template>
                        </b-table>
                    </validation-observer>
                </b-col>
            </b-row>
            <b-button class="px-40" variant="outline-primary" @click="addNewFun">
                添加选项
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
            propertyPrarms: {
                estimatesTime: 20,
                autoAccept: 1,
                startNum: 1
            },
            visible: false,
            tableList: [],
            title: ''


        };
    },
    computed: {
        ...mapState('user', ['userInfo']),

    },
    methods: {

        //保存
        addMobileConfirm() {

            this.$refs.modalTable.validate().then(success => {
                console.log(this.tableList, 'll');
            })
        },
        addNewFun() {
            if (this.title.includes('电话')) {
                this.tableList.push({
                    mobile: '',
                })
            } else {
                this.tableList.push({
                    emil: '',
                })
            }

        },
        deleteFun(index) {
            this.tableList.splice(index, 1)
        },

    }
}


</script>