<template>
    <!--基础信息-->
    <div class="default-card p-40" id="mealBaseInfo">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">基础信息</div>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group label="餐品名称">
                    <validation-provider
                        #default="{ errors }"
                        name="餐品名称"
                        rules="required"
                    >
                        <b-form-input v-model="baseForm.name" maxlength="100" placeholder="必填，餐品名称"/>
                        <small class="text-danger">{{errors[0]}}</small>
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
                    <el-color-picker v-model="baseForm.posButtonColor" popper-class="colorPicker"></el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="4" md="6" sm="12">
                <b-form-group label="厨房名称（按需填写）">
                    <b-form-input v-model="baseForm.kitchenName" maxlength="100" placeholder="厨房显示屏、厨房小票上展示的名称"/>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-form-group label="KDS颜色">
                    <el-color-picker v-model="baseForm.kdsColor" popper-class="colorPicker"></el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="12" md="12" sm="12">
                <b-form-group label="餐品图片">
                    <PUpload
                        :limit="1"
                        :fileList.sync="fileList"
                        cropper
                        @onSuccess=""
                    />
                </b-form-group>
                <div class="color999">支持图片格式：JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
            </b-col>
        </b-row>
        <b-row class="mt-20">
            <b-col lg="6" md="12" sm="12">
                <b-form-group label="餐品描述">
                    <b-form-textarea
                        id="textarea-default"
                        v-model="baseForm.description"
                        placeholder="餐品描述"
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
                fileList: []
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
