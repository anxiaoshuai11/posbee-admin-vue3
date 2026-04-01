<template>
    <div class="base-setting">
        <!-- 奶茶机对接开关 -->
        <div class="switch-row">
            <span class="label">{{ $t('enAbleBubble') }}</span>
            <b-form-checkbox v-model="isConnected" v-permiss="$route.name" name="check-button" switch inline @change="switchChange"></b-form-checkbox>
        </div>
        <!-- 对接说明 -->
        <div class="desc" v-show="isConnected">
            <div class="desc-title">{{ $t('setupInstructions') }}</div>
            <ol>
                <li>{{ $t('setupInstructionsTip1') }}</li>
                <li>{{ $t('setupInstructionsTip2') }}</li>
                <li>
                    {{ $t('setupInstructionsTip3') }}
                    <a href="javascript:;" class="to-setting" @click="goSetting">{{ $t('goSetting') }}</a>
                </li>
            </ol>
        </div>
        <!-- 对应表 -->
        <div class="tables-row" v-show="isConnected">
            <!-- 冰度 -->
            <div class="table-block">
                <div class="table-title">
                    <div class="blue-bar"></div>
                    <div class="mr-8 title">{{ $t('iceLevel') }}</div>
                    <b-button class="cancel-btn d-flex align-items-center justify-content-center" variant="primary" @click="applyToAll(1)">
                        <span class="font-small-4">{{ $t('normalSelect') }}</span>
                    </b-button>
                </div>
                <div class="ice-list">
                    <div class="left">
                        <div class="title">{{ $t('iceLevelMachine') }}</div>
                        <div>{{ $t('normalIce') }}</div>
                        <div>{{ $t('lessIce') }}</div>
                        <div>{{ $t('noIce') }}</div>
                        <div>{{ $t('roomTermp') }}</div>
                        <div>{{ $t('hot') }}</div>
                    </div>
                    <div class="right">
                        <div class="title">{{ $t('frontModifierGroup') }}</div>
                        <draggable v-if="frontIceList.length > 0" v-model="frontIceList" :key="iceKey" :options="{ animation: 150, handle: '.drag-handle' }" @end="onIceDragEnd">
                            <div v-for="(item, idx) in frontIceList" :key="item.id" style="cursor: move" class="draggable-row d-flex justify-content-between drag-handle">
                                <div>{{ item.name }}</div>
                                <feather-icon class="sort-icon" icon="ListIcon" size="24" />
                            </div>
                        </draggable>
                        <div class="no-data" v-else>
                            <div v-for="i in 5"></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 甜度 -->
            <div class="table-block mr-80">
                <div class="table-title">
                    <div class="blue-bar"></div>
                    <div class="mr-8 title">{{ $t('sugarLevel') }}</div>
                    <b-button class="cancel-btn d-flex align-items-center justify-content-center" variant="primary" @click="applyToAll(2)">
                        <!--应用到全部-->
                        <span class="font-small-4">{{ $t('normalSelect') }}</span>
                    </b-button>
                </div>
                <div class="ice-list">
                    <div class="left">
                        <div class="title">{{ $t('sugarLevelMachine') }}</div>
                        <div>{{ $t('regularSugar') }}</div>
                        <div>{{ $t('regularSugar1') }}</div>
                        <div>{{ $t('regularSugar2') }}</div>
                        <div>{{ $t('regularSugar3') }}</div>
                        <div>{{ $t('regularSugar4') }}</div>
                    </div>
                    <div class="right">
                        <div class="title">{{ $t('frontModifierGroup') }}</div>
                        <draggable v-if="frontSugarList.length > 0" v-model="frontSugarList" :key="sugarKey" :options="{ animation: 150, handle: '.drag-handle' }" @end="onSugarDragEnd">
                            <div v-for="(item, idx) in frontSugarList" :key="item.id" style="cursor: move" class="draggable-row d-flex justify-content-between drag-handle">
                                <div>{{ item.name }}</div>
                                <feather-icon class="sort-icon" icon="ListIcon" size="24" />
                            </div>
                        </draggable>
                        <div class="no-data" v-else>
                            <div v-for="i in 5"></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- 口味加料 -->
            <FlavorList ref="flavorList" @addMaterial="addMaterial"></FlavorList>
            <Modal
                v-model="closeSwitchVisible"
                ref="closeSwitch"
                :title="$t('confirmRemind')"
                :confirm-text="$t('confirmBtn')"
                :cancel-text="$t('cancel')"
                @confirm="swichConfirm"
                @cancel="switchCancel"
            >
                <div class="confirm-text">
                    {{ $t('closeSwitchTip') }}
                </div>
            </Modal>
        </div>
    </div>
</template>

<script>
import { update_milk_tea_setting_status, update_milk_tea_ice_setting, update_milk_tea_sugar_setting } from '@/api/modules/bubble';
import draggable from 'vuedraggable';
import FlavorList from './FlavorList.vue';
import { mapState } from 'vuex';
export default {
    name: 'BaseSetting',
    components: { draggable, FlavorList },
    props: {
        defaultValue: {
            type: Object,
            default: () => {}
        },
        statusInfo: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            isConnected: false,
            frontIceList: [],
            frontSugarList: [],
            baseSetting: {},

            closeSwitchVisible: false,
            selectType: 1,
            sugarKey: '',
            iceKey: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        defaultValue(newVal) {
            if (newVal) {
                this.getBaseSetting();
            }
        }
    },
    created() {},
    methods: {
        goSetting() {
            // 跳转到设置页面
            this.$router.push('/printer/index');
        },
        switchChange() {
            if (this.isConnected) {
                const canEnable = this.ensureExclusiveMachine();
                if (!canEnable) {
                    this.isConnected = false;
                    return;
                }
                this.swichConfirm();
            } else {
                this.$refs.closeSwitch.visible = true;
            }
        },
        swichConfirm() {
            this.closeSwitchVisible = false;
            const data = {
                merchantId: this.merchantDetail.merchantId,
                isOpen: this.isConnected ? 1 : 0
            };
            update_milk_tea_setting_status(data).then((res) => {
                this.$emit('freahData');
                this.$message.success();
            });
        },
        switchCancel() {
            this.closeSwitchVisible = false;
            this.isConnected = true;
        },
        onIceDragEnd() {
            this.updateIceSetting(this.frontIceList);
        },
        ensureExclusiveMachine() {
            const status = this.statusInfo || {};
            if (status?.isOpen == 1 && status?.machineType && status.machineType !== 1) {
                this.$message.error(this.$t('milkTea.onlyOneMachineTip'));
                return false;
            }
            return true;
        },
        onSugarDragEnd() {
            this.updateSugarSetting(this.frontSugarList);
        },
        applyToAll(type) {
            this.selectType = type;
            this.$refs.flavorList.visible = true;
        },
        addMaterial(item) {
            if (this.selectType == 1) {
                this.updateIceSetting(item.optionList);
            } else {
                this.updateSugarSetting(item.optionList);
            }
        },
        updateIceSetting(target) {
            const data = {
                merchantId: this.merchantDetail.merchantId,
                iceSettings: []
            };
            target.map((target, index) => {
                data.iceSettings.push({
                    iceLevel: index + 1,
                    optionId: target.id
                });
            });

            update_milk_tea_ice_setting(data)
                .then((res) => {
                    this.$emit('freahData');
                    this.$message.success();
                })
                .catch(() => {});
        },
        updateSugarSetting(target) {
            const data = {
                merchantId: this.merchantDetail.merchantId,
                sugarSettings: []
            };
            target.map((target, index) => {
                data.sugarSettings.push({
                    sugarLevel: index + 1,
                    optionId: target.id
                });
            });

            update_milk_tea_sugar_setting(data)
                .then((res) => {
                    this.$emit('freahData');
                    this.$message.success();
                })
                .catch(() => {});
        },
        getBaseSetting() {
            const res = this.deepClone(this.defaultValue);
            this.sugarKey = Math.random() + 'sugarKey';
            this.iceKey = Math.random() + 'iceKey';
            this.baseSetting = res;
            this.isConnected = res.isOpen == 1 && res.machineType == 1;
            let iceList = [],
                sugarList = [];
            res.iceSettings?.map((target) => {
                iceList.push({
                    id: target.optionId,
                    name: target.optionName
                });
            });
            this.frontIceList = iceList;
            res.sugarSettings?.map((target) => {
                sugarList.push({
                    id: target.optionId,
                    name: target.optionName
                });
            });
            this.frontSugarList = sugarList;
        },
        frontIceListSortIconShow(idx, row, bool) {
            this.$set(this.frontIceList, idx, { ...row, showIcon: bool });
        },
        frontSugarListSortIconShow(idx, row, bool) {
            this.$set(this.frontSugarList, idx, { ...row, showIcon: bool });
        }
    }
};
</script>

<style lang="scss" scoped>
.base-setting {
    background: #fff;
    padding: 32px 24px;
    border-radius: 8px;
    .switch-row {
        display: flex;
        .label {
            font-size: 18px;
            font-weight: 600;

            margin-right: 12px;
        }
    }
    .desc {
        margin-top: 18px;
        color: #666;
        font-size: 14px;
        .desc-title {
            font-weight: 500;
            margin-bottom: 6px;
        }
        ol {
            margin: 0;
            padding-left: 18px;
            li {
                margin-bottom: 4px;
                line-height: 1.8;
            }
        }
        .to-setting {
            color: #4a7cff;
            margin-left: 6px;
            text-decoration: underline;
            cursor: pointer;
            font-size: 14px;
        }
    }
    .tables-row {
        margin-top: 68px;
        display: flex;
        .table-title {
            display: flex;
            align-items: center;
            margin-bottom: 15px;
            .blue-bar {
                height: 16px;
                width: 5px;
                background-color: #695aff;
                margin-right: 8px;
            }
            .title {
                font-size: 16px;
                font-weight: 600;
            }
        }
        .ice-list {
            display: flex;
            .left {
                div {
                    width: 200px;
                    height: 48px;
                    padding: 12px;
                    border: 1px solid #efefef;
                }
            }
            .right {
            }
            .title {
                background-color: #f5f5fa;
                color: #999999;
                width: 200px;
                height: 48px;
                padding: 12px;
                border: 1px solid #efefef;
            }
            .no-data {
                div {
                    width: 200px;
                    height: 48px;
                    padding: 12px;
                    border: 1px solid #efefef;
                }
            }
        }
    }
}

.mr-8 {
    margin-right: 8px;
}

.mr-80 {
    margin-left: 80px;
}

.draggable-row {
    display: flex;
    align-items: center;
    width: 200px;
    padding: 12px;
    height: 48px;
    border: 1px solid #efefef;
    background: #fff;
    transition: box-shadow 0.2s;
    overflow: hidden;

    .sort-icon {
        opacity: 0;
        transition: opacity 0.2s;
    }

    &:hover {
        .sort-icon {
            opacity: 1;
        }
    }
}
.draggable-row .drag-handle {
    flex-shrink: 0;
    margin-right: 6px;
}
.draggable-row span:last-child {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    display: block;
    flex: 1;
}

.confirm-text {
    padding: 20px;
}
</style>
