<template>
    <section>
        <div class="d-flex flex-column justify-content-center mt-20vh" v-if="step === 1">
            <PDragUpload
                    :limit="10000"
                    multiple
                    class="m-auto"
                    ref="fileUpload"
                    type="image"
                    folder="product"
                    @upload="uploadFileFun"
                    needLocalUrl
                    :fileList.sync="fileList">`
            </PDragUpload>
            <div class="d-flex justify-content-center color999 mt-20">支持图片格式：JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
        </div>
        <b-row v-if="step === 2" class="d-flex justify-content-center mt-40">
            <b-col lg="11" md="12" sm="12">
                <b-row>
                    <b-col class="d-flex align-items-center">
                        <div class="font-weight-bolder">导入餐品图片：{{tableData.length}}</div>
                        <b-badge variant="light-success ml-20">已匹配：{{matchAlready}}</b-badge>
                        <b-badge variant="light-danger ml-20">未匹配：{{matchUnmatched}}</b-badge>
                    </b-col>
                    <b-col lg="4" md="4" sm="12" class="d-flex justify-content-end">
                        <b-button
                            class="cancel-btn position-relative"
                            target="continue-upload-img"
                            variant="outline-primary"
                        >
                            <feather-icon icon="PlusIcon" size="14"/>
                            <span class="ml-8">继续上传</span>
                            <input
                                type="file"
                                class="file-input cursor-pointer"
                                accept="image/png, image/jpeg, image/gif, image/jpg,image/bmp"
                                @input="changeImageFun"
                                multiple
                            >
                        </b-button>
                    </b-col>
                </b-row>
                <b-row class="mt-40">
                    <b-col>
                        <b-form-radio-group v-model="importType" :options="modeOptions"/>
                        <div class="mt-12 text-danger">{{typeRemark}}</div>
                    </b-col>
                </b-row>
                <b-row style="height: 40vh" class="mt-40">
                    <b-col>
                        <b-table
                            :items="tableData"
                            responsive="lg"
                            :fields="tableColumns"
                            show-empty
                            primary-key="id"
                            no-sort-reset
                            hover
                            no-local-sorting
                            sticky-header="40vh"
                            :empty-text="$t('tableNoData')"
                        >
                            <template v-slot:head(check)="{item}">
                                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange">
                                </b-form-checkbox>
                            </template>
                            <template #cell(check)="{item}">
                                <b-form-checkbox-group v-model="tableChecked">
                                    <b-form-checkbox :disabled="item.disabledCheck" :value="item.index"></b-form-checkbox>
                                </b-form-checkbox-group>
                            </template>
                            <template #cell(imageUrl)="{item}">
                                <b-img width="50px" :src="item.imageUrl" alt=""/>
                            </template>
                            <template #cell(name)="{item}">
                                <b-form-input
                                    v-model="item.name"
                                    :disabled="item.disabledInput"
                                    @change="nameChangeFun(item)"
                                    @keydown.enter.native="nameChangeFun(item)"
                                    placeholder="请输入口味加料库名称"/>
                            </template>
                            <template #cell(assMeal)="{item}">
                                <div>{{item.assMeal || '—'}}</div>
                                <div class="color999" v-if="item.assMeal">匹配到 {{item.ids.length}} 个同名餐品</div>
                            </template>
                            <template #cell(importState)="{item}">
                                <span v-if="item.importState === 1">未找到对应的餐品</span>
                                <span v-if="item.importState === 2">处理成功</span>
                            </template>
                        </b-table>
                    </b-col>
                </b-row>
                <div class="d-flex justify-content-center mt-40">
                    <SubmitButton style="min-width: 160px;" :loading="submitLoading" text="导入" @click="importBatchFun"/>
                </div>
            </b-col>
        </b-row>
    </section>
</template>

<script>
    import {common_upload} from '@/api/modules/upload'
    import {mapState} from 'vuex'
    import {
        meal_image_import_list,
        meal_image_import_batch
    } from '@/api/modules/product'

    export default {
        data() {
            this.modeOptions = [
                {text: '跳过已存在图片的餐品', value: 1},
                {text: '更新已存在图片的餐品', value: 2},
            ]
            this.tableColumns = [
                {key: 'check', label: ''},
                {key: 'imageUrl', label: '图片'},
                {key: 'name', label: '名称'},
                {key: 'assMeal', label: '关联餐品'},
                //importState  0为空，1为未匹配 2为匹配
                {key: 'importState', label: '导入状态'},
            ]
            return {
                fileList: [],
                step: 1,
                tableChecked: [],
                importType: 1,
                tableData: [],
                submitLoading: false,
                match: {
                    already: 0,
                    unmatched: 0
                }
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            //可以选择的数组(过滤已经上传和未匹配的)
            canCheckArr() {
                return this.tableData.filter(item => {
                    //非禁用并且匹配到的
                    return !item.disabledCheck && item.ids?.length
                })
            },
            isCheckAll: {
                get() {
                    const {canCheckArr, tableChecked} = this
                    return tableChecked.length && canCheckArr.length && tableChecked.length === canCheckArr?.length
                },
                set(val) {
                    if (val) {
                        this.tableChecked = this.canCheckArr.map(item => {
                            return item.index
                        })
                    }
                }
            },
            typeRemark() {
                return this.importType === 2 ? '*如果餐品已经存在图片，则导入后图片将会替换为最新的图片。' : '*如果餐品已经存在图片，则导入后图片不会进行替换。'
            },
            matchAlready() {
                return this.tableData.filter(item => item.ids.length).length
            },
            matchUnmatched() {
                return this.tableData.filter(item => !item.ids.length).length
            }
        },
        methods: {
            checkAllChange(val) {
                //取消全选的时候清除tableChecked
                if (!val) {
                    this.tableChecked = []
                }
            },
            uploadFileFun(val) {
                this.step = 2
                let imgName = val.name.split('.')[0]
                meal_image_import_list({
                    mealName: imgName,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.step = 2
                    let index = this.tableData.length
                    let obj = {
                        index,
                        name: imgName,
                        imageUrl: val.base64Url,
                        ids: res.ids || [],
                        disabledInput: false,
                        disabledCheck: false,
                        file: val.file
                    }
                    if (res.ids?.length) {
                        obj.assMeal = imgName
                        this.tableChecked.push(index)
                    } else {
                        obj.assMeal = ''
                        //未找到对应的餐品
                        obj.importState = 1
                        obj.disabledCheck = true
                    }
                    this.tableData.push(obj)
                })
            },
            importBatchFun() {
                if (!this.tableChecked) {
                    return
                }
                this.submitLoading = true
                //需要导入的列表
                let importList = this.tableChecked.map(ind => {
                    return this.tableData.find(item => item.index === ind)
                })
                let proArr = []
                importList.map(item => {
                    proArr.push(new Promise((resolve, reject) => {
                        common_upload(item.file, 'product').then(res => {
                            resolve({
                                imageUrl: res.Location,
                                mealIds: item.ids
                            })
                        }).catch(err => {
                            reject(err)
                        })
                    }))
                })
                Promise.all(proArr).then(list => {
                    meal_image_import_batch({
                        importList: list,
                        //导入方式: 1:跳过已存在图片的餐品 2:更新已存在图片的餐品
                        type: this.importType,
                        merchantId: this.merchantDetail.merchantId
                    }).then(res => {
                        this.$message.success('导入处理成功')
                        this.submitLoading = false
                        this.setImportState(importList)
                    }).catch(err => {
                        this.submitLoading = false
                    })
                })
            },
            //标记导入的状态
            setImportState(list) {
                let table = this.tableData.map(item => {
                    let obj = list.find(val => val.index === item.index)
                    if (obj) {
                        //处理成功
                        item.importState = 2
                        item.disabledInput = true
                        item.disabledCheck = true
                        this.tableChecked = this.tableChecked.filter(ind => ind !== item.index)
                    }
                    return item
                })
                //所有的都导入之后，自动关闭导入导出弹窗
                if(table.every(item => item.disabledInput)) {
                    this.$emit('closePopup')
                }
                this.tableData = table
            },
            changeImageFun(e) {
                Array.from(e.target.files).map(file => {
                    const limitMB = file.size / 1024 / 1024 < 5
                    if(!limitMB) {
                        this.$message.error(`上传图片大小不能超过 5MB!`)
                        return
                    }
                    const reader = new FileReader()
                    reader.readAsDataURL(file)
                    reader.onloadend = () => {
                        this.uploadFileFun({
                            name: file.name,
                            base64Url: reader.result,
                            file: file
                        })
                    }
                })
            },
            nameChangeFun(item) {
                meal_image_import_list({
                    mealName: item.name,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    item.ids = res.ids
                    if (res.ids?.length) {
                        item.assMeal = item.name
                        //空
                        item.importState = 0
                        item.disabledCheck = false
                        this.tableChecked.push(item.index)
                    } else {
                        item.assMeal = ''
                        //未找到对应的餐品
                        item.importState = 1
                        item.disabledCheck = true
                        this.tableChecked = this.tableChecked.filter(ind => ind !== item.index)
                    }
                    this.$set(this.tableData, item.index, item)
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .file-input {
        width: inherit;
        height: inherit;
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        opacity: 0;
    }

    .mt-20vh {
        margin-top: 20vh;
    }
</style>
