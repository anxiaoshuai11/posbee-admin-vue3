<template>
    <!--新增等位页面选项-->
    <Modal
        v-model="visible"
        :title="$t('addedOptionEquipage')"
        size="lg"
        @confirm="submitBtn"
        @cancel="visible = false"
    >
        <validation-observer
            ref="waitConfigRules"
            tag="form"
        >
            <b-row class="mb-20 d-flex justify-content-center">
                <b-col lg="7" md="12" sm="12">
                    <!--选项标题-->
                    <b-form-group :label="$t('optionHeading')">
                        <AppendInput
                            type="text"
                            v-model="form.title"
                            :validationProviderName="$t('optionHeading')"
                            rules="required"
                            :placeholder="$t('mandatorOptionTitle')"
                            isForm
                            :classArr="['w-100']"
                            :maxLength="30">
                        </AppendInput>
                    </b-form-group>
                    <!--选项-->
                    <b-form-group :label="$t('option')">
                        <validation-provider
                            #default="{ errors }"
                            :name="$t('option')"
                            vid="option"
                            rules="required"
                        >
                            <div v-for="(item, index) in configList" :key="index"
                                 class="d-flex align-items-center mb-16">
                                <div class="tag d-flex align-items-center">
                                    <b-form-input v-model="item.name" :placeholder="$t('addOption')"/>
                                    <div class="w-lg-112 w-md-90 d-flex ml-1 justify-content-between">
                                        <div class="border-btn" @click="addBtn(index)">
                                            <feather-icon size="20" icon="PlusIcon"/>
                                        </div>
                                        <div class="border-btn" @click="deleteBtn(index)"
                                             v-show="configList.length > 1">
                                            <feather-icon size="20" icon="XIcon"/>
                                        </div>
                                    </div>
                                </div>
                                <MoveSort class="ml-20" v-model="configList" :index="index" @change=""></MoveSort>
                            </div>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                    <!--选项数量限制-->
                    <b-form-group label="">
                        <div class="d-flex">
                            <!--选项数量限制-->
                            <label class="font-small-4 mr-8">{{$t('optionNumberLimit')}}</label>
                            <div id="popover-numLimit" class="popover-icon"></div>
                        </div>
                        <div class="d-flex align-items-center">
                            <!--最少可选-->
                            <b-form-input
                                type="number"
                                class="w-lg-112 w-md-112"
                                v-model="form.minNum"
                                :placeholder="$t('leastOptional')"
                                onkeyup="value = value.replace(/[^\d]/g, '')"/>
                            <div class="ml-12 mr-12" style="color: #D9D9D9">—</div>
                            <!--选项数量限制-->
                            <validation-provider
                                ref="optionNumberLimit"
                                #default="{ errors }"
                                :name="$t('optionNumberLimit')"
                                vid="num"
                                rules="maxLimit|minMaxLimit"
                            >
                                <!--最多可选-->
                                <b-form-input
                                    type="number"
                                    class="w-lg-112 w-md-112"
                                    v-model="form.maxNum"
                                    :placeholder="$t('mostOptional')"
                                    onkeyup="value = value.replace(/[^\d]/g, '')"/>
                                <small class="text-danger">{{ minMaxLimitValidate(errors) }}</small>
                            </validation-provider>
                        </div>
                        <small class="text-danger">{{ minMaxLimitError }}</small>
                    </b-form-group>
                    <!--同时适用-->
                    <b-form-group :label="$t('applySimultaneously')">
                        <div class="demo-inline-spacing">
                            <b-form-checkbox
                                class="mt-0 mb-12"
                                v-for="(item, index) in codeValueOption"
                                v-model="selected"
                                :value="item.value"
                                :key="index"
                            >
                                {{item.label}}
                            </b-form-checkbox>
                        </div>
                    </b-form-group>
                </b-col>
            </b-row>
        </validation-observer>
        <!-- popover -->
        <b-popover
            target="popover-numLimit"
            triggers="hover"
            placement="top"
        >
            <div>
                <div>{{$t('popoverWaitConfig_1')}}</div>
                <div>{{$t('example')}}</div>
                <!--0-1，代表最多可以选择1个；-->
                <div>{{$t('popoverWaitConfig_2')}}</div>
                <!--1-1，代表必须选择1个；-->
                <div>{{$t('popoverWaitConfig_3')}}</div>
                <!--1-5，代表至少需要选择1个，但是不能超过5个。-->
                <div>{{$t('popoverWaitConfig_4')}}</div>
            </div>
        </b-popover>
    </Modal>
</template>
<script>
    import {
        add_merchant_options,
        merchant_options_detail,
        edit_options_options
    } from '@/api/modules/wait'
    import {mapState} from 'vuex'

    export default {
        props: {
            codeValueOption: {
                type: Array,
                default: () => []
            },
            curItem: {
                type: Object,
                default: () => {
                }
            }
        },
        data() {
            return {
                visible: false,
                form: {
                    title: '',
                    maxNum: '1',
                    minNum: '0',
                },
                configList: [
                    {name: ''}
                ],
                selected: [],
                minMaxLimitError: ""
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    this.form = {
                        title: '',
                        maxNum: '1',
                        minNum: '0',
                    }
                    this.configList = [
                        {name: ''}
                    ]
                    this.selected = []
                    return
                }
                const {curItem} = this
                //编辑
                if (curItem.id) {
                    //获取详情
                    merchant_options_detail(curItem.id).then((res) => {
                        this.form = {
                            title: res.title,
                            maxNum: res.maxNum,
                            minNum: res.minNum,
                        }
                        this.configList = JSON.parse(res.options)
                        if (res.applicableChannel) {
                            this.selected = res.applicableChannel.split(',')
                        }
                    })
                    return
                }
                //新增的时候默认全部选中
                this.selected = this.codeValueOption.map(item => {
                    return item.value
                })
            }
        },
        mounted() {
            this.$extend('maxLimit', {
                validate: (val) => {
                    return String(val) !== '0'
                },
                //最大值不能为0
                message: this.$t('maxConnot0')
            })
            this.$extend('minMaxLimit', {
                validate: (val) => {
                    const {form} = this
                    return Number(val) >= Number(form.minNum)
                },
                //最多可选数量不能小于最少可选数量
                message: this.$t('waitConfigLimitMsg')
            })
        },
        methods: {
            addBtn() {
                this.configList.push({name: ''})
            },
            deleteBtn(index) {
                if (this.configList.length === 1) {
                    return
                }
                this.configList = this.configList?.filter((item, i) => index !== i)
            },
            minMaxLimitValidate(errors) {
                this.minMaxLimitError = errors[0]
                return ''
            },
            submitBtn({ showSubmitLoading }) {
                this.$refs['waitConfigRules'].validate().then(success => {
                    if (!success) {
                        return
                    }
                    // this.debounceFun(() => {
                        this.addWaitOption({ showSubmitLoading })
                    // })()
                })
            },
            addWaitOption({ showSubmitLoading }) {
                const {curItem, form} = this
                let options = []
                let minNum = form.minNum === '' ? 0 : form.minNum
                let maxNum = form.maxNum === '' ? this.configList.length : form.maxNum
                this.configList.map((item, index) => {
                    if (String(item.name).trim()) {
                        options.push({
                            sort: index + 1,
                            ...item
                        })
                    }
                })
                let params = {
                    minNum,
                    maxNum,
                    title: form.title,
                    applicableChannel: this.selected.join(','),
                    options: options.length ? JSON.stringify(options) : '',
                    merchantId: this.merchantDetail.merchantId
                }
                showSubmitLoading(true)
                //编辑
                showSubmitLoading(true)
                if (curItem.id) {
                    params.id = curItem.id
                    edit_options_options(params).then(() => {
                        this.visible = false
                        this.$bus.$emit('merchantOptionsList')
                        this.$message.success()
                        showSubmitLoading(false)
                    })
                } else {
                    //新增
                    add_merchant_options(params).then(() => {
                        this.visible = false
                        this.$bus.$emit('merchantOptionsList')
                        this.$message.success()
                        showSubmitLoading(false)
                    })
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .tag {
        padding: 0.57rem 0.57rem 0.57rem 0.85rem;
        background-color: #FAFAFF;
    }

    .moveImg {
        width: 0.78rem;
        height: 0.78rem;
        margin: 0;
        cursor: pointer;

        &:hover {
            transform: scale(1.3);
        }
    }
</style>
