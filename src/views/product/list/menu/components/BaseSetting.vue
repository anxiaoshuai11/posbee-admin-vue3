<template>
    <!--基础信息-->
    <div class="default-card p-40" id="menuBaseInfo">
        <div class="color333 font-weight-bolder font-medium-4 mb-20">{{$t('baseInfo')}}</div>
        <div class="line mb-32"></div>
        <b-row>
            <b-col lg="7" md="6" sm="12">
                <b-form-group :label="$t('menuName')">
                    <validation-provider
                        #default="{ errors }"
                        :name="$t('menuName')"
                        rules="required"
                    >
                        <b-form-input v-model="baseForm.name" maxlength="100" :placeholder="$t('menuNameMust')"/>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row class="mt-1">
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('posName')">
                    <b-form-input v-model="baseForm.posName" maxlength="100" :placeholder="$t('displayPOSName')"/>
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group label="" style="margin-top: 2rem;">
                    <el-color-picker
                        v-model="baseForm.posButtonColor"
                        popper-class="colorPicker">
                    </el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row class="mt-1">
            <b-col lg="12" md="12" sm="12">
                <b-form-group :label="$t('menuImg')">
                    <PUpload
                        :limit="1"
                        :fileList.sync="fileList"
                        cropper
                        @onSuccess=""
                    />
                </b-form-group>
                <div class="color999">{{ $t('imgFormat') }}</div>
            </b-col>
        </b-row>
        <b-row class="mt-3">
            <b-col lg="7" md="12" sm="12">
                <b-form-group :label="$t('menudes')">
                    <b-form-textarea
                        v-model="baseForm.description"
                        id="textarea-default"
                        :placeholder="$t('menudes')"
                        rows="4"
                        maxlength="800"
                    />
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
                    image: '',
                    description: '',
                    posName: ''
                },
                fileList: []
            }
        },
        watch: {
            fileList(newVal) {
                this.baseForm.image = newVal[0]?.url || ''
            },
            initData(newVal) {
                this.baseForm = JSON.parse(JSON.stringify(newVal))
                if (newVal.image) {
                    this.fileList = [{
                        name: '',
                        url: newVal.image
                    }]
                }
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
    .line{
        width: calc(100% + 5.7rem);
        margin-left: -2.85rem;
        // margin-bottom: 30px;
    }
</style>
