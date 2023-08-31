<template>
    <!--基础信息-->
    <div class="default-card p-40" id="mealBaseInfo">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{ $t('baseInfo') }}</div>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group :label="$t('mealName')">
                    <validation-provider
                        #default="{ errors }"
                        :name="$t('mealName')"
                        rules="required"
                    >
                        <b-form-input v-model="baseForm.name" maxlength="100" :placeholder="$t('mealNameRequire')"/>
                        <small class="text-danger">{{errors[0]}}</small>
                    </validation-provider>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group :label="$t('posName')">
                    <b-form-input v-model="baseForm.posName" maxlength="100" :placeholder="$t('displayPOSName')"/>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-form-group :label="$t('posBtnColor')">
                    <el-color-picker v-model="baseForm.posButtonColor" popper-class="colorPicker"></el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group :label="$t('kitchenName')">
                    <b-form-input v-model="baseForm.kitchenName" maxlength="100" :placeholder="$t('kitchenDisplayName')"/>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-form-group :label="$t('KDSColor')">
                    <el-color-picker v-model="baseForm.kdsColor" popper-class="colorPicker"></el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-form-group :label="$t('mealImg')">
                    <PUpload
                        :limit="1"
                        :fileList.sync="fileList"
                        cropper
                        showMeal
                        :cropperOptions="cropperOptions"
                        @onSuccess=""
                    />
                </b-form-group>
                <div class="color999">{{ $t('mealImgFormat') }}</div>
            </b-col>
        </b-row>
        <b-row class="mt-20">
            <b-col lg="6" md="12" sm="12">
                <b-form-group :label="$t('mealDes')">
                    <b-form-textarea
                        id="textarea-default"
                        v-model="baseForm.description"
                        :placeholder="$t('mealDes')"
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
                    posName: '',
                    kdsColor: '#695AFF',
                    kitchenName: ''
                },
                fileList: [],
                cropperOptions:{
                    centerBox:true,  // 截图框限制在图片内
                    fixed: true,  // 是否开启截图框固定宽高比
                    fixedNumber:[3,2], // 截图框固定宽高比
                    infoTrue: true,  // 展示真实输出图片宽高
                    full:true  // 是否输出原图比例的截图
                }
            }
        },
        watch: {
            fileList(newVal) {
                this.baseForm.image = newVal[0]?.url || ''
            },
            initData(newVal) {
                const {
                    name,
                    posButtonColor,
                    image,
                    description,
                    posName,
                    kdsColor,
                    kitchenName
                } = newVal
                this.baseForm = {
                    name,
                    posButtonColor,
                    image,
                    description,
                    posName,
                    kdsColor,
                    kitchenName
                }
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
</style>
