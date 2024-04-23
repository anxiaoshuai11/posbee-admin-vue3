<template>
    <div class="mt-2">
        <div class="mb-12">{{ $t('modifierName') }}</div>
        <b-row>
            <b-col xl="8" lg="10" md="12" sm="12">
                <b-table
                    v-show="sortList && sortList.length"
                    ref="dragTable"
                    class="border-e6e6e6 w-100"
                    :items="sortList"
                    responsive="lg"
                    :fields="tableColumns"
                    show-empty
                    primary-key="id"
                    no-sort-reset
                    hover
                    :empty-text="$t('tableNoData')"
                >
                    <template v-slot:head(kitchenName)>
                        <div class="d-flex" style="min-width: 10rem;">
                            <span class="mr-1">{{ $t('tableKitchenName') }}</span>
                            <div id="kitchen-name-tip" class="popover-icon position-relative"></div>
                        </div>
                    </template>
                    <template #cell(sort)="{ item }">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                    </template>
                    <template #cell(name)="{ item }">
                      <validation-provider #default="{ errors }" rules="required">
                        <b-form-input
                            v-model="item.name"
                            maxlength="100"
                            :autofocus="item.isFocus"
                            @change="(val) => updateOptionName(val, item.key)"
                            :placeholder="$t('enterOptions')"
                        />
                        <small class="text-danger">{{ errors[0] }}</small>
                      </validation-provider>
                    </template>
                    <template #cell(kitchenName)="{ item }">
                        <validation-provider #default="{ errors }">
                            <b-form-input
                                    v-model="item.kitchenName"
                                    maxlength="100"
                                    @change="(val) => updateOptionName(val, item.key)"
                                    :placeholder="$t('inputKitchenName')"
                            />
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </template>
                    <template #cell(price)="{ item }">
                        <b-input-group prepend="$" append="" class="input-group-merge">
                            <b-form-input
                                type="number"
                                v-model="item.price"
                                @keydown="(event) => priceKeyDownFun(event, item.price)"
                                :placeholder="$t('cost')"
                            />
                        </b-input-group>
                    </template>
                    <template #cell(actions)="{ item, index }">
                        <div class="ws-noWrp">
                            <b-button variant="flat-primary" class="p-0" @click="deleteFun(item, index)">
                                {{ $t('delete') }}
                            </b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-popover
            target="kitchen-name-tip"
            triggers="hover"
            placement="top"
        >
            <div>{{$t('kitchenDisplayName')}}</div>
        </b-popover>
        <b-button class="px-40" variant="outline-primary" @click="addNewFun">
            {{ $t('addOption') }}
        </b-button>
    </div>
</template>

<script>
import { sortTable } from '@/mixins/sortTable'
import { mapState } from 'vuex'
import { positiveIntegerFractionalPart } from '@/utils/validators'
import i18n from '@/libs/i18n'
import { v4 as uuidv4 } from 'uuid'

export default {
    props: {
        initData: {
            type: Object,
            default: () => {},
        },
    },
    mixins: [sortTable],
    data() {
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'name', label: i18n.t('option') },
            { key: 'kitchenName', label: i18n.t('tableKitchenName') },
            { key: 'price', label: i18n.t('cost') },
            { key: 'actions', label: i18n.t('actions') },
        ]
        return {
            sortList: [],
            //删除的口味加料库
            deleteList: [],
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('chargingList', ['actionPopup']),
        optionList() {
            return [
                ...this.deleteList,
                ...this.sortList.map((item, sort) => {
                    return {
                        id: item.id || null,
                        isDelete: 0,
                        merchantId: this.merchantDetail.merchantId,
                        price: parseInt(Number(item.price) * 10000000 / 100000),
                        materialId: this.actionPopup?.id || null,
                        name: item.name,
                        kitchenName: item.kitchenName || "",
                        key: item.key,
                        sort,
                    }
                }),
            ]
        },
    },
    watch: {
        initData(newVal) {
            if (!newVal.optionList) {
                return
            }
            this.sortList = newVal.optionList?.map((item) => {
                item.price = Number(item.price) / 100
                item.key = item.id
                return item
            })
        },
    },
    mounted() {
        this.initSort(this.$refs.dragTable)
        this.$extend('required', {
          validate: (val) => {
            return Boolean(val)
          },
          //最大值不能为0  ===>  修改 最大值可以为0
          message: this.$t('inputOptionName'),
        })
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data())
        },
        addNewFun() {
            this.sortList.push({
                sort: this.sortList.length + 1,
                name: '',
                price: '',
                isDelete: 0,
                key: uuidv4(),
                isFocus: true
                // merchantId: this.merchantDetail.merchantId
                // materialId: ''
                // id
            })
            this.$bus.$emit('transferOptions', {
                option: this.sortList.slice(-1)[0],
                operate: 'add',
            })
        },
        deleteFun(val, index) {
            const { actionPopup } = this
            //是编辑且当前的item有id，表示是服务端返回的,isDelete改为1, 价格乘以100
            if (actionPopup.id && val?.id) {
                this.deleteList.push({
                    ...val,
                    price: val.price * 100,
                    isDelete: 1,
                })
            }
            this.sortList.splice(index, 1)
            this.$bus.$emit('transferOptions', {
                index,
                operate: 'delete',
            })
        },
        priceKeyDownFun(event, val) {
            positiveIntegerFractionalPart(event, val)
        },
        updateOptionName(val, key) {
            this.$bus.$emit('transferOptions', {
                name: val,
                key,
                operate: 'update',
            })
        },
    },
}
</script>

<style></style>
