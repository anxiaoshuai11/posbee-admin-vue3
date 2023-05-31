<template>
    <Modal
        v-model="visible"
        title="新建打印方案"
        size="lg"
        confirm-text="保存，前往配置样式"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center">
            <b-col lg="11" md="11" sm="12">
                <validation-observer
                    class="my-20"
                    ref="newPrint"
                    tag="form">
                    <b-row>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="方案名称">
                                <validation-provider
                                    #default="{ errors }"
                                    name="方案名称"
                                    rules="required"
                                >
                                    <b-form-input v-model="form.scheme" placeholder="必填，设备名称"/>
                                    <small class="text-danger">{{ errors[0] }}</small>
                                </validation-provider>
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="方案类型">
                                <v-select
                                    v-model="form.type"
                                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                    label="label"
                                    :options="typeOption"
                                    placeholder="方案类型"
                                    :clearable="false"
                                />
                            </b-form-group>
                        </b-col>
                    </b-row>
                    <b-row>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="就餐方式">
                                <v-select
                                    v-model="form.diningStyle"
                                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                    label="label"
                                    :options="diningStyleOption"
                                    placeholder="方案类型"
                                    multiple
                                />
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="打印尺寸">
                                <b-form-input disabled v-model="form.printSize" placeholder="必填，设备名称"/>
                            </b-form-group>
                        </b-col>
                    </b-row>
                    <b-row>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="打印机提示音">
                                <v-select
                                    v-model="form.cueTone"
                                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                    label="label"
                                    :options="cueToneOption"
                                    placeholder="打印机提示音"
                                    :clearable="false"
                                />
                            </b-form-group>
                        </b-col>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="打印份数">
                                <v-select
                                    v-model="form.copies"
                                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                    label="label"
                                    :options="copiesOption"
                                    placeholder="打印份数"
                                    :clearable="false"
                                />
                            </b-form-group>
                        </b-col>
                    </b-row>
                    <b-row>
                        <b-col lg="6" md="6" sm="12">
                            <b-form-group label="语言（餐品、就餐方式）">
                                <v-select
                                    v-model="form.cueTone"
                                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                    label="label"
                                    :options="cueToneOption"
                                    placeholder="打印机提示音"
                                    :clearable="false"
                                />
                            </b-form-group>
                        </b-col>
                    </b-row>
                </validation-observer>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    export default {
        data() {
            return {
                visible: true,
                form: {
                    scheme: '',
                    type: '',
                    diningStyle: '',
                    printSize: '3 1/8\'\' X 230\'',
                    cueTone:  {label: '无提示音', value: 0},
                    copies:  {label: '1份', value: 1}
                }
            }
        },
        computed:  {
            ...mapState('print', ['typeOption', 'diningStyleOption', 'cueToneOption', 'copiesOption'])
        },
        created() {
            this.$store.commit('print/SET_CUE_TONE_OPTION', [
                {label: '无提示音', value: 0},
                {label: '1声', value: 1},
                {label: '2声', value: 2},
                {label: '3声', value: 3},
            ])
            this.$store.commit('print/SET_COPIES_OPTION', [
                {label: '1份', value: 1},
                {label: '1份', value: 2},
                {label: '1份', value: 3},
            ])
        },
        methods: {
            submitFun() {

            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
