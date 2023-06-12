<template>
    <!--基础信息-->
    <div class="default-card p-40" id="menuBaseInfo">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">基础信息</div>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group label="口味加料库名称">
                    <validation-provider
                        #default="{ errors }"
                        name="口味加料库名称"
                        rules="required"
                    >
                        <b-form-input v-model="baseForm.name" maxlength="100" placeholder="必填，口味加料库名称"/>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group label="POS名称（按需填写）">
                    <b-form-input v-model="baseForm.posName" maxlength="100" placeholder="POS上展示的名称"/>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-form-group label="POS按钮颜色">
                    <el-color-picker
                        v-model="baseForm.posButtonColor"
                        popper-class="colorPicker">
                    </el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
    </div>
</template>

<script>

    export default {
        props: {
            initData: {
                type: Object,
                default: () => {
                }
            }
        },
        data() {
            return {
                baseForm: {
                    name: '',
                    posButtonColor: '#695AFF',
                    posName: ''
                },
            }
        },
        watch: {
            initData(newVal) {
                this.baseForm = JSON.parse(JSON.stringify(newVal))
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
            }
        }
    }

</script>

<style lang="scss">
    .colorPicker {
        left: 324px !important;
    }
</style>
