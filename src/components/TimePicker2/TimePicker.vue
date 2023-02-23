<template>
  <div class="picker d-flex align-items-center">
    <div class="numInputWrapper">
      <input
        v-model="hour"
        type="number"
        step="5"
        min="0"
        max="59"
        maxlength="2"
        tabindex="-1"
        aria-label="Hour"/>
      <div class="arrowUp"></div>
      <div class="arrowDown"></div>
    </div>
    <div class="separator">:</div>
    <div class="numInputWrapper">
      <input
        type="number"
        step="5"
        min="0"
        max="59"
        maxlength="2"
        tabindex="-1"
        aria-label="Minute"/>
    </div>
    <div class="ampm" @click="toggleAMPM">{{ampm}}</div>
  </div>
</template>

<script>

  export default {
    data() {
      return {
        hour: '08',
        Minute: '00',
        ampm: 'AM'
      }
    },
    methods: {
      // checkOnlyInputInteger(row,index,type){
      //   const t = row[index].charAt(0);
      //   if(t =='0' && !type) row[index] = row[index].substr(1,row[index].length);
      //   row[index] =  row[index].replace(/[^0-9]/g,'');
      // }
      toggleAMPM() {
        this.ampm = this.ampm === 'AM' ? 'PM' : 'AM'
      }
    }
  }

</script>

<style lang="scss" scoped>
  .picker{
    width: 200px;
    height: 42px;
    border: 1px solid #d8d6de;
    .numInputWrapper{
      width: 40%;
      height: 100%;
    }
    input{
      width: 100%;
      height: 100%;
      border: none;
      outline:none;
      background:none;
      text-align: center;
      caret-color: #6e6b7b;
    }
    .separator{
      height: 100%;
      color: #393939;
      font-weight: bold;
      display: flex;
      align-items: center;
    }
    .arrowUp:after {
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
    }
  }
  .ampm{
    cursor: pointer;
    text-align: center;
    color: #393939;
  }

  .picker input:focus .numInput{
    border: none;
  }
</style>
