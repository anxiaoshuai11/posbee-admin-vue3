<template>
    <Modal
        v-model="visible"
        :title="$t('editDesBatch')"
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="9" md="10" sm="12">
                <div class="mb-20">{{ $t('selectedMeal') }}</div>
                <vue-perfect-scrollbar
                    :settings="{maxScrollbarLength: 150}"
                    class="h-24vh bg-FAFAFA"
                >
                    <div class="p-28 h-24vh">
                        <b-form-checkbox-group v-model="mealIds" class="d-flex flex-column">
                            <b-form-checkbox
                                class="mb-28"
                                :value="item.mealId"
                                v-for="item in checkedList"
                                :key="item.mealId">
                                {{item.name}}
                            </b-form-checkbox>
                        </b-form-checkbox-group>
                    </div>
                </vue-perfect-scrollbar>
            </b-col>
        </b-row>
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="9" md="10" sm="12">
                <b-form-group :label="$t('mealDes')">
                    <b-form-textarea
                        id="textarea-default"
                        v-model="description"
                        :placeholder="$t('mealDes')"
                        maxLength="800"
                        rows="4"
                    />
                </b-form-group>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {
        meal_all,
        meal_barch_update_tax,
        paymant_setting_tax,
        meal_barch_update_des
    } from '@/api/modules/product'
    import {mapState} from 'vuex'

    export default {
        props: {
            tableChecked: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                visible: false,
                checkedList: [],
                mealIds: [],
                description: ''
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    Object.assign(this.$data, this.$options.data())
                    return
                }
                this.mealIds = [...this.tableChecked]
                meal_all({
                    mealName: '',
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.checkedList = this.tableChecked.map(id => {
                        return res.find(item => item.mealId === id)
                    })
                })
            }
        },
        methods: {
            submitFun({showSubmitLoading}) {
                if(this.mealIds?.length) {
                    showSubmitLoading(true)
                    meal_barch_update_des({
                        description: this.description,
                        mealIds: this.mealIds,
                        merchantId: this.merchantDetail.merchantId
                    }).then(res => {
                        this.$message.success()
                        this.visible = false
                        showSubmitLoading(false)
                    })
                }else{
                    this.$message.show({
                        title: `${this.$t('selectedItems')}`,
                        icon: 'none',
                        variant: 'secondary'
                    })
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .h-24vh {
        width: 100%;
        height: 24vh;
    }
</style>
