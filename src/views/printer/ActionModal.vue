<template>
    <Modal v-model="visible" :title="$t('addNewPrintePlan')" size="lg" :confirm-text="confirmText" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center mt-20 mb-8">
            <b-col lg="11" md="11" sm="12" style="height: 70vh; overflow-y: scroll">
                <BaseSetting ref="BaseSetting" @schemeTypeFun="schemeTypeFun"></BaseSetting>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import BaseSetting from './BaseSetting';
import { printing_create } from '@/api/modules/printer';
import { mapState } from 'vuex';
import { foregroundTicket } from '@/dictionary/template/foregroundTicket';
import { transactionTicket } from '@/dictionary/template/transactionTicket';
import { kitchenTicket } from '@/dictionary/template/kitchenTicket';
import { packagingTicket } from '@/dictionary/template/packagingTicket';
import { tagTicket } from '@/dictionary/template/tagTicket';

export default {
    components: {
        BaseSetting
    },
    data() {
        return {
            visible: false,
            confirmText: this.$t('saveAndNextStep')
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'languageList'])
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.$store.commit('printer/SUBMIT_PARAMS', {});
                this.$store.commit('printer/SCHEME_DETAIL', {});
                this.$nextTick(() => {
                    this.$refs['BaseSetting'].resetData('create');
                });
            }
        }
    },
    methods: {
        //监听
        schemeTypeFun(val) {
            this.confirmText = val?.value === 6 ? this.$t('saveChanges') : this.$t('saveAndNextStep');
        },
        submitFun({ showSubmitLoading }) {
            this.$refs['BaseSetting'].validate((params) => {
                showSubmitLoading(true);
                let ticket = null;
                //在ticketConfig中添加选中语言的默认字号
                if (params.type === 3) {
                    //新建标签方案，默认的语言使用英文
                    let defaultLang = this.languageList?.find((item) => item.code === 'en');

                    if (!defaultLang.id && this.languageList?.length) {
                        //如果没有英文则使用第一个语言
                        defaultLang = this.languageList[0];
                    }
                    ticket = JSON.parse(JSON.stringify(tagTicket()));
                    for (let key in ticket) {
                        if (!ticket[key].languageIds || key === 'other') {
                            continue;
                        }
                        ticket[key].languageIds = [defaultLang].map((item) => {
                            //初始化对应语言的字号大小
                            if (key === 'orderType') {
                                ticket[key][`size_1_${item.id}`] = 20;
                                ticket[key][`default_size_1_${item.id}`] = 20;
                            } else if (key === 'mealName') {
                                ticket[key][`size_1_${item.id}`] = 18;
                                ticket[key][`default_size_1_${item.id}`] = 18;
                            } else if (key === 'modifier') {
                                ticket[key][`size_1_${item.id}`] = 14;
                                ticket[key][`default_size_1_${item.id}`] = 14;
                            }
                            return {
                                ...item,
                                sampleText: ticket[key].defaultSampleText
                            };
                        });
                    }
                } else {
                    if (params.type === 1) {
                        ticket = foregroundTicket();
                    } else if (params.type === 2) {
                        ticket = kitchenTicket();
                    } else if (params.type === 4) {
                        //交易小票
                        ticket = transactionTicket();
                    } else if (params.type === 5) {
                        ticket = packagingTicket();
                    } else if (params.type === 6) {
                        ticket = null;
                    }
                    //需要进行多语言处理的模块
                    const LANGUAGE_LIST = ['order', 'meal', 'expense', 'totalItems', 'orderType', 'channel', 'tranAmount'];
                    for (let key in ticket) {
                        params.languageIds.map((langId) => {
                            //往配置中插入对应语言的slider初始值
                            if (key !== 'other') {
                                ticket[key][`slider_${langId}`] = 50;
                            }
                            //（特殊）后厨小票的footer模块中有就餐方式，需要使用size_4_0的多语言
                            if (key === 'footer' && params.type === 2) {
                                if (ticket[key].size_4_0) {
                                    ticket[key][`size_4_${langId}`] = ticket[key].size_4_0;
                                }
                                if (ticket[key].default_size_4_0) {
                                    ticket[key][`default_size_4_${langId}`] = ticket[key].default_size_4_0;
                                }
                            }
                            //初始化语言对应的字号
                            if (LANGUAGE_LIST.includes(key)) {
                                //是否有size_1_0, 有的话就进行多语言处理
                                if (ticket[key].size_1_0) {
                                    ticket[key][`size_1_${langId}`] = ticket[key].size_1_0;
                                }
                                if (ticket[key].size_2_0) {
                                    ticket[key][`size_2_${langId}`] = ticket[key].size_2_0;
                                }
                                if (ticket[key].size_3_0) {
                                    ticket[key][`size_3_${langId}`] = ticket[key].size_3_0;
                                }
                                if (ticket[key].default_size_1_0) {
                                    ticket[key][`default_size_1_${langId}`] = ticket[key].default_size_1_0;
                                }
                                if (ticket[key].default_size_2_0) {
                                    ticket[key][`default_size_2_${langId}`] = ticket[key].default_size_2_0;
                                }
                                if (ticket[key].default_size_3_0) {
                                    ticket[key][`default_size_3_${langId}`] = ticket[key].default_size_3_0;
                                }
                            }
                        });
                    }
                }
                //后厨小票不需要线上点餐的开关
                if (params.type === 2 && params.extendJson.hasOwnProperty('orderOnlinePrinter')) {
                    delete params.extendJson.orderOnlinePrinter;
                }
                //将配置项转为json进行存储
                params.dingStyleIds = JSON.stringify(params.dingStyleIds);
                params.languageIds = JSON.stringify(params.languageIds);
                params.ticketConfig = JSON.stringify(ticket);
                params.extendJson = JSON.stringify(params.extendJson || {});

                printing_create(params)
                    .then((res) => {
                        this.$bus.$emit('productPrintingList');
                        showSubmitLoading(false);
                        this.$message.success();
                        this.visible = false;
                        this.$store.commit('printer/DEFAULT_ACTIVE_INDEX', 1);
                        //打开对应的样式配置弹窗
                        if (params.type !== 6) {
                            this.$bus.$emit('openTicketPopup', {
                                id: res,
                                type: params.type
                            });
                        }
                    })
                    .catch(() => {
                        showSubmitLoading(false);
                    });
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
