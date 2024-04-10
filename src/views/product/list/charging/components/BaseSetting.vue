<template>
    <!--基础信息-->
    <div id="menuBaseInfo">
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group class="form-group-required" :label="$t('chargeName')">
                    <validation-provider #default="{ errors }" :name="$t('chargeName')" rules="required">
                        <b-form-input v-model="baseForm.name" maxlength="100" :placeholder="$t('modifierNameRequire')" required />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
        </b-row>
        <!--        <b-row>-->
        <!--            <b-col lg="4" md="6" sm="12">-->
        <!--                <b-form-group :label="$t('posName')">-->
        <!--                    <b-form-input v-model="baseForm.posName" maxlength="100" :placeholder="$t('displayPOSName')"/>-->
        <!--                </b-form-group>-->
        <!--            </b-col>-->
        <!--        </b-row>-->
        <!--        <b-row>-->
        <!--            <b-col lg="12" md="12" sm="12">-->
        <!--                <b-form-group :label="$t('posBtnColor')">-->
        <!--                    <el-color-picker-->
        <!--                        v-model="baseForm.posButtonColor"-->
        <!--                        popper-class="colorPicker">-->
        <!--                    </el-color-picker>-->
        <!--                </b-form-group>-->
        <!--            </b-col>-->
        <!--        </b-row>-->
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

<style lang="scss" scoped>
.colorPicker {
    left: 324px !important;
}
</style>
