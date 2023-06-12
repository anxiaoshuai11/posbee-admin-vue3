<template>
    <Modal
        v-model="visible"
        :title="$t('importantTitle')"
        size="md"
        :confirmText="$t('confirmBtn')"
        @confirm="confirmFun"
        @cancel="visible = false">
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="8" md="11" sm="12">
                <div class="font-weight-bolder font-medium-2 mb-32">{{ $t('confirmImportCust') }}</div>
                <div class="font-medium-1">{{ $t('importWay') }}</div>
                <b-form-group>
                    <b-form-radio
                        class="mt-20"
                        name="export-mode"
                        :value="1"
                        @change="typeChangeFun"
                    >{{ $t('filterSameMobile') }}
                    </b-form-radio>
                    <b-form-radio
                        class="mt-20"
                        name="export-mode"
                        :value="2"
                        @change="typeChangeFun"
                    >{{$t('updateSameMobile')}}
                    </b-form-radio>
                </b-form-group>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    import {
        user_import
    } from '@/api/modules/customer'
    export default {
        props: {
            importType: {
                type: Number,
                default: null
            },
            fileList: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return{
                visible: false,
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
        },
        methods: {
            confirmFun({showSubmitLoading}) {
                if(!this.importType) {
                    this.$message.show({
                        title: this.$t('selectedImportWay'),
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                showSubmitLoading(true)

                let formData = new FormData()
                formData.append('file', this.fileList[0].file)
                formData.append('merchantId', this.merchantDetail.merchantId)
                formData.append('type', this.importType)

                user_import(formData).then(res => {
                    showSubmitLoading(false)
                    this.$message.success()
                    this.visible = false
                    this.$emit('onSuccess')
                })
            },
            typeChangeFun(val) {
                this.$emit('update:importType', val)
            }
        }
    }

</script>

<style lang="scss" scoped>
    .export-radio{
        min-height: 40px;
    }
</style>
