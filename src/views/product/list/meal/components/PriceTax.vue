<template>
  <div class="default-card mt-12 p-40">
    <div class="color333 font-weight-bolder font-medium-4 mb-24">价格&税</div>
    <b-form-group>
      <b-form-radio-group
        v-model="radioValue"
        :options="options"
        class="demo-inline-spacing"
        name="radio-inline"
      />
    </b-form-group>
    <!--单规格-->
    <b-row v-show="radioValue === 1">
      <b-col lg="2" md="6" sm="12">
        <b-input-group
          prepend="$"
          append=""
          class="input-group-merge"
        >
          <b-form-input placeholder="" />
        </b-input-group>
      </b-col>
    </b-row>
    <!--多规格-->
    <b-row v-show="radioValue === 2">
      <b-col lg="6" md="6" sm="12">
        <b-table
          class="w-100 mt-20 mb-0 border-e6e6e6"
          :items="priceTable"
          responsive="lg"
          :fields="priceColumns"
          show-empty
          primary-key="id"
          :empty-text="$t('tableNoData')"
        >
          <template #cell(specification)="{item, index}">
            <b-form-input placeholder="如：小份、中份，大份" />
          </template>
          <template #cell(price)="{item, index}">
            <b-input-group
              prepend="$"
              append=""
              class="input-group-merge"
            >
              <b-form-input placeholder="输入价格" />
            </b-input-group>
          </template>
          <template #cell(actions)="{item, index}">
            <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun">{{$t('delete')}}</b-button>
          </template>
        </b-table>
        <div class="w-100 h-76 d-flex align-items-center justify-content-start">
          <b-button style="min-width: 200px;"  variant="outline-primary" @click="">添加规格</b-button>
        </div>
      </b-col>
    </b-row>
    <!--指定时间价格-->
    <b-row v-show="radioValue === 3" class="mt-32">
      <b-col lg="3" md="12" sm="12" class="d-flex align-items-center">
        <div class="mr-20 ws-noWrp">基础价格</div>
        <b-input-group
          prepend="$"
          append=""
          class="input-group-merge"
        >
          <b-form-input placeholder="" />
        </b-input-group>
      </b-col>
    </b-row>
    <b-row v-show="radioValue === 3" class="mt-32">
      <b-col lg="6" md="12" sm="12">
        <div>时间价格</div>
        <b-table-simple
          class="w-100 mb-0 border-e6e6e6 mt-16"
          responsive="lg"
          show-empty
          primary-key="id"
          :empty-text="$t('tableNoData')"
        >
          <template #cell(actions)="{item, index}">

          </template>
          <b-thead>
            <b-tr>
              <b-th>天</b-th>
              <b-th>时间</b-th>
              <b-th>价格</b-th>
              <b-th>操作</b-th>
            </b-tr>
          </b-thead>
          <b-tbody>
            <b-tr v-for="(item, index) in timeTable" :key="index">
              <b-td>{{item.day}}</b-td>
              <b-td>{{item.time}}</b-td>
              <b-td>{{item.price}}</b-td>
              <b-th rowspan="999" v-if="index === 0">
                <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="deleteFun">编辑</b-button>
                <b-button variant="flat-primary" class="p-0 ws-noWrp ml-40" @click="deletePriceTimeFun">{{$t('delete')}}</b-button>
              </b-th>
            </b-tr>
          </b-tbody>
        </b-table-simple>
      </b-col>
    </b-row>
  </div>
</template>

<script>

  export default {
    data() {
      this.options = [
        { text: '单规格价格', value: 1 },
        { text: '多规格价格', value: 2 },
        { text: '指定时间价格', value: 3 }
      ]
      this.priceColumns = [
        //选项标题
        { key: 'specification', label: '规格选项'},
        { key: 'price', label: '价格'},
        //操作
        { key: 'actions' , label: this.$t('actions')},
      ]
      this.timeColumns = [
        //选项标题
        { key: 'day', label: '天'},
        { key: 'time', label: '时间'},
        { key: 'price', label: '价格'},
        //操作
        { key: 'actions' , label: this.$t('actions')},
      ]
      return {
        radioValue: 3,
        priceTable: [
          {specification: '12212', price: '速度是2'}
        ],
        timeTable: [
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'},
          {day: '12212', time: '速度是2', price: '$39.99'}
        ]
      }
    },
    methods: {
      deletePriceTimeFun() {
        this.$bus.$emit('confirmModal', {
          visible: true,
          content: '确定删除吗？',
          confirmCallback: () => {

          }
        })
      },
      deleteFun() {

      }
    }
  }

</script>

<style lang="scss" scoped>
  .h-76{
    height: 76px;
  }
</style>
