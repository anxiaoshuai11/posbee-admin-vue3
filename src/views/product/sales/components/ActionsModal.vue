<template>
    <Modal
        v-model="visible"
        :title="modalTitle"
        size="lg"
    >
        <validation-observer ref="salesForm">
            <b-row class="d-flex justify-content-center my-40">
                <b-col lg="9" md="12" sm="12">
                    <b-row>
                        <b-col>
                            <b-form-group :label="$t('saleClass')">
                                <validation-provider
                                    #default="{ errors }"
                                    :name="$t('saleClass')"
                                    rules="required"
                                >
                                    <b-form-input v-model="form.name" maxlength="100" :placeholder="$t('requireSalesName')"/>
                                    <!-- <small class="text-danger">{{ errors[0] }}</small> -->
                                    <small class="text-danger" v-if="errors[0]">{{ $t('scaleCateRequired') }}</small>
                                </validation-provider>
                            </b-form-group>
                        </b-col>
                    </b-row>
                    <b-row>
                        <b-col>
                            <b-form-group :label="$t('salesClassDes')">
                                <b-form-textarea
                                    v-model="form.description"
                                    id="textarea-default"
                                    :placeholder="$t('optionalSalesDes')"
                                    rows="4"
                                    maxlength="500"
                                />
                            </b-form-group>
                        </b-col>
                    </b-row>
                </b-col>
            </b-row>
        </validation-observer>
        <template slot="footer">
            <b-button
                class="cancel-btn"
                v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                variant="outline-primary"
                @click="visible = false"
            >{{ $t('closeBtn') }}
            </b-button>
            <b-button v-if="!salesId" variant="outline-primary" @click="saveCreatFun">{{$t('saveAndCreated')}}</b-button>
            <b-button variant="primary" @click="saveFun">{{$t('save')}}</b-button>
        </template>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    import {
        salesclass_create,
        salesclass_detail,
        salesclass_update
    } from '@/api/modules/product'

    export default {
        props: {
            salesId: {
                type: [Number, String],
                default: ''
            }
        },
        data() {
            return {
                visible: false,
                form: {
                    name: '',
                    description: ''
                }
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            modalTitle() {
                return this.salesId ? this.$t('editSalesClass') : this.$t('addNewSalesCategory')
            },
            params() {
                const {form} = this
                return {
                    description: form.description,
                    merchantId: this.merchantDetail.merchantId,
                    name: form.name
                }
            }
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    Object.assign(this.$data, this.$options.data())
                    this.$refs.salesForm.reset()
                    return
                }
                //编辑
                if (this.salesId) {
                    salesclass_detail(this.salesId).then(res => {
                        this.form = {
                            name: res.name,
                            description: res.description
                        }
                    })
                }
            }
        },
        methods: {
            salesclassCreate() {
                return new Promise((resolve, reject) => {
                    salesclass_create(this.params).then(res => {
                        this.$emit('onSuccess')
                        this.$message.success()
                        resolve(res)
                    }).catch(err => {
                        reject()
                    })
                })
            },
            salesclassUpdate() {
                salesclass_update({
                    id: this.salesId,
                    ...this.params
                }).then(res => {
                    this.$emit('onSuccess')
                    this.$message.success()
                    this.visible = false
                })
            },
            //保存并创建
            saveCreatFun() {
                this.$refs.salesForm.validate().then(success => {
                    if (!success) {
                        return
                    }
                    this.salesclassCreate().then(res => {
                        this.form = {
                            name: '',
                            description: ''
                        }
                        this.$refs.salesForm.reset()
                    })
                })
            },
            saveFun() {
                this.$refs.salesForm.validate().then(success => {
                    if (!success) {
                        return
                    }
                    //编辑
                    if (this.salesId) {
                        this.salesclassUpdate()
                    } else {
                        this.salesclassCreate().then(res => {
                            this.visible = false
                        })
                    }
                })
            }
        }
    }

</script>

<style>

</style>
